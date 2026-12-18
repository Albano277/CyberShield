
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { incidentsCollection } = require('./firestore');
const { requireAuth } = require('./auth');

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
// AI-assisted protection of all incident management endpoints.
app.use('/api/incidents', requireAuth);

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
        const snapshot = await incidentsCollection
            .orderBy('createdAt', 'asc')
            .get();

        const records = snapshot.docs.map(doc => ({
            ...doc.data(),
            id: doc.id
        }));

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
app.patch('/api/incidents/:id', async (req, res) => {
    try {
        const docRef = incidentsCollection.doc(req.params.id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({
                message: 'Incident not found'
            });
        }

        const { status, findings } = req.body || {};

        const validStatuses = [
            'Open', 'Investigating', 'Resolved'
        ];

        const updates = {};

        // Validate status when provided
        if (status !== undefined) {
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    message: 'Invalid incident status'
                });
            }

            updates.status = status;
        }

        // Validate investigation findings when provided
        if (findings !== undefined) {
            if (
                typeof findings !== 'string' ||
                findings.length > 5000
            ) {
                return res.status(400).json({
                    message: 'Investigation findings must be text and cannot exceed 5000 characters'
                });
            }

            updates.findings = findings.trim();
        }

        // Reject requests without supported update fields
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'Provide a valid status or investigation findings'
            });
        }

        // Record the most recent investigation update
        updates.updatedAt = new Date().toISOString();

        await docRef.update(updates);

        // Retrieve the updated incident from Firestore
        const updatedDoc = await docRef.get();

        res.status(200).json({
            ...updatedDoc.data(),
            id: updatedDoc.id
        });

    } catch (error) {
        console.error('Firestore update error:', error);
        res.status(500).json({
            message: 'Failed to update incident'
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
