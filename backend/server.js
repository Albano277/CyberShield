
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {
    db,
    incidentsCollection,
    usersCollection
} = require('./firestore');

const { requireAuth } = require('./auth');

const {
    requireRole,
    requireAdmin,
    canAccessIncident
} = require('./authorization');

const app = express();
const PORT = process.env.PORT || 8080;

// AI-assisted incident type classification and validation
const validIncidentTypes = [
    'Phishing',
    'Malware',
    'Unauthorized Access',
    'Data Breach',
    'Denial of Service',
    'Suspicious Network Activity',
    'Other'
];

// Middleware
app.use(cors());
app.use(express.json());

// AI-assisted authentication and role-based authorization.
// Require a verified identity and approved role.
app.use('/api/incidents', requireAuth, requireRole);

// Restrict administrative endpoints to approved administrators.
app.use('/api/admin', requireAuth, requireRole, requireAdmin);

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the CyberShield API'
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        application: 'CyberShield',
        timestamp: new Date().toISOString()
    });
});

// AI-assisted Firestore integration
// Retrieve incidents from persistent database storage
app.get('/api/incidents', async (req, res) => {
    try {

        // AI-assisted investigation-level access control.
        // Administrators can view all incidents.
        // Analysts can only view their assigned investigations.

        const query = req.user.role === 'admin'
            ? incidentsCollection
            : incidentsCollection.where(
                'assignedTo', '==', req.user.uid
            );

        const snapshot = await query.get();

        const records = snapshot.docs
            .map(doc => ({
                ...doc.data(),
                id: doc.id
            }))
            .sort((a, b) =>
                a.createdAt.localeCompare(b.createdAt)
            );

        res.status(200).json(records);
    } catch (error) {
        console.error('Firestore retrieval error:', error);
        res.status(500).json({
            message: 'Failed to retrieve incidents'
        });
    }
});

// Report a new cybersecurity incident
app.post('/api/incidents', async (req, res) => {
    const { title, description, severity, type } = req.body || {};

    if (
        typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim() ||
        !['Low', 'Medium', 'High', 'Critical'].includes(severity) ||
        !validIncidentTypes.includes(type)
    ) {
        return res.status(400).json({
            message: 'Valid title, description, severity, and incident type are required'
        });
    }

    try {
        const docRef = incidentsCollection.doc();

        const incident = {
            id: docRef.id,
            title: title.trim(),
            description: description.trim(),
            type,
            severity,
            status: 'Open',
            findings: '',

            // AI-assisted investigation assignment.
            assignedTo: req.user.role === 'analyst'
                ? req.user.uid
                : null,

            createdBy: req.user.uid,
            createdAt: new Date().toISOString()
        };

        await docRef.set(incident);

        res.status(201).json(incident);
    } catch (error) {
        console.error('Firestore creation error:', error);
        res.status(500).json({
            message: 'Failed to report incident'
        });
    }
});

// AI-assisted investigation status and findings updates

// AI-assisted investigation updates and atomic authorization.
app.patch('/api/incidents/:id', async (req, res) => {
    try {
        const docRef = incidentsCollection.doc(req.params.id);
        const { status, findings } = req.body || {};

        const result = await db.runTransaction(async transaction => {
            const doc = await transaction.get(docRef);

            if (!doc.exists) {
                return {
                    statusCode: 404,
                    body: { message: 'Incident not found' }
                };
            }

            const incident = doc.data();

            // Verify current investigation access.
            if (!canAccessIncident(req.user, incident)) {
                return {
                    statusCode: 403,
                    body: {
                        message: 'Access denied: investigation not assigned to you'
                    }
                };
            }

            const updates = {};

            if (status !== undefined) {
                if (!['Open', 'Investigating', 'Resolved'].includes(status)) {
                    return {
                        statusCode: 400,
                        body: { message: 'Invalid incident status' }
                    };
                }

                updates.status = status;
            }

            if (findings !== undefined) {
                if (
                    typeof findings !== 'string' ||
                    findings.length > 5000
                ) {
                    return {
                        statusCode: 400,
                        body: {
                            message: 'Investigation findings must be text and cannot exceed 5000 characters'
                        }
                    };
                }

                updates.findings = findings.trim();
            }

            if (Object.keys(updates).length === 0) {
                return {
                    statusCode: 400,
                    body: {
                        message: 'Provide a valid status or investigation findings'
                    }
                };
            }

            updates.updatedAt = new Date().toISOString();

            // Save only after authorization and validation.
            transaction.update(docRef, updates);

            return {
                statusCode: 200,
                body: {
                    ...incident,
                    ...updates,
                    id: doc.id
                }
            };
        });

        return res.status(result.statusCode).json(result.body);

    } catch (error) {
        console.error('Firestore update error:', error);

        return res.status(500).json({
            message: 'Failed to update incident'
        });
    }
});


// AI-assisted authenticated user profile endpoint.
app.get('/api/me', requireAuth, requireRole, (req, res) => {
    res.status(200).json({
        uid: req.user.uid,
        email: req.user.email || '',
        role: req.user.role
    });
});

// AI-assisted administrator user management.
app.get('/api/admin/users', async (req, res) => {
    try {
        const snapshot = await usersCollection.get();

        const users = snapshot.docs.map(doc => ({
            uid: doc.id,
            email: doc.data().email || '',
            role: doc.data().role
        }));

        return res.status(200).json(users);

    } catch (error) {
        console.error('User retrieval error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve users'
        });
    }
});

// AI-assisted administrator role management.
app.patch('/api/admin/users/:uid', async (req, res) => {
    const { role } = req.body || {};
    const { uid } = req.params;

    if (!['admin', 'analyst'].includes(role)) {
        return res.status(400).json({
            message: 'Invalid user role'
        });
    }

    // Prevent administrators from changing their own role.
    if (uid === req.user.uid) {
        return res.status(403).json({
            message: 'You cannot change your own role'
        });
    }

    try {
        const userRef = usersCollection.doc(uid);

        const result = await db.runTransaction(async transaction => {
            const adminDoc = await transaction.get(
                usersCollection.doc(req.user.uid)
            );

            if (!adminDoc.exists || adminDoc.data().role !== 'admin') {
                return {
                    statusCode: 403,
                    body: { message: 'Administrator access required' }
                };
            }

            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) {
                return {
                    statusCode: 404,
                    body: { message: 'User not found' }
                };
            }

            transaction.update(userRef, {
                role,
                updatedAt: new Date().toISOString(),
                updatedBy: req.user.uid
            });

            return {
                statusCode: 200,
                body: {
                    uid,
                    email: userDoc.data().email || '',
                    role
                }
            };
        });

        return res.status(result.statusCode).json(result.body);

    } catch (error) {
        console.error('Role update error:', error);

        return res.status(500).json({
            message: 'Failed to update user role'
        });
    }
});


// AI-assisted administrator investigation assignment.
app.patch('/api/admin/incidents/:id/assignment', async (req, res) => {
    const { assignedTo } = req.body || {};

    if (
        assignedTo !== null &&
        (
            typeof assignedTo !== 'string' ||
            !assignedTo.trim() ||
            assignedTo.includes('/')
        )
    ) {
        return res.status(400).json({
            message: 'Provide a valid analyst ID or null'
        });
    }

    try {
        const incidentRef = incidentsCollection.doc(req.params.id);

        const result = await db.runTransaction(async transaction => {
            const adminDoc = await transaction.get(
                usersCollection.doc(req.user.uid)
            );

            if (!adminDoc.exists || adminDoc.data().role !== 'admin') {
                return {
                    statusCode: 403,
                    body: { message: 'Administrator access required' }
                };
            }

            const incidentDoc = await transaction.get(incidentRef);

            if (!incidentDoc.exists) {
                return {
                    statusCode: 404,
                    body: { message: 'Incident not found' }
                };
            }

            if (assignedTo !== null) {
                const analystDoc = await transaction.get(
                    usersCollection.doc(assignedTo)
                );

                if (
                    !analystDoc.exists ||
                    analystDoc.data().role !== 'analyst'
                ) {
                    return {
                        statusCode: 400,
                        body: {
                            message: 'Assignment requires an approved security analyst'
                        }
                    };
                }
            }

            const updates = {
                assignedTo,
                assignedBy: req.user.uid,
                updatedAt: new Date().toISOString()
            };

            transaction.update(incidentRef, updates);

            return {
                statusCode: 200,
                body: {
                    ...incidentDoc.data(),
                    ...updates,
                    id: incidentDoc.id
                }
            };
        });

        return res.status(result.statusCode).json(result.body);

    } catch (error) {
        console.error('Assignment error:', error);

        return res.status(500).json({
            message: 'Failed to update investigation assignment'
        });
    }
});

// AI-assisted modification to support automated API testing.
// Start the server only when this file is executed directly.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`CyberShield backend running on port ${PORT}`);
    });
}

// Export the Express application for Jest and Supertest.
module.exports = app;
