
const { usersCollection } = require('./firestore');

// AI-assisted role-based access control middleware.
// Deny access unless the authenticated user has an approved role.

const validRoles = ['admin', 'analyst'];

async function requireRole(req, res, next) {
    try {
        if (!req.user || !req.user.uid) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }

        const userDoc = await usersCollection
            .doc(req.user.uid)
            .get();

        if (
            !userDoc.exists ||
            !validRoles.includes(userDoc.data().role)
        ) {
            return res.status(403).json({
                message: 'Access denied: approved user role required'
            });
        }

        req.user.role = userDoc.data().role;

        return next();

    } catch (error) {
        console.error('Authorization error:', error);

        return res.status(500).json({
            message: 'Unable to verify user permissions'
        });
    }
}

// Restrict administrative operations to administrators.
function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Administrator access required'
        });
    }

    return next();
}

// Verify investigation-level access permissions.
function canAccessIncident(user, incident) {
    return Boolean(
        user && incident && (
            user.role === 'admin' ||
            (
                user.role === 'analyst' &&
                incident.assignedTo === user.uid
            )
        )
    );
}

module.exports = {
    requireRole,
    requireAdmin,
    canAccessIncident
};
