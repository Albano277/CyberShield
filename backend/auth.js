// AI-assisted Firebase authentication middleware.
// Verifies user identity before allowing protected API access.

const { initializeApp, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const projectId = process.env.NODE_ENV === 'test'
    ? 'demo-cybershield'
    : 'cybershield-albano';

const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({ projectId });

const firebaseAuth = getAuth(firebaseApp);

async function requireAuth(req, res, next) {
    const authorization = req.headers.authorization || '';

    const match = authorization.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            message: 'Authentication required'
        });
    }

    try {
        const decodedToken = await firebaseAuth.verifyIdToken(
            match[1]
        );

        req.user = decodedToken;

        return next();
    } catch {
        return res.status(401).json({
            message: 'Invalid or expired authentication token'
        });
    }
}

module.exports = { requireAuth };