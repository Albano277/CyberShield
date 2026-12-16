const { Firestore } = require('@google-cloud/firestore');

// AI-assisted Firestore configuration.
// Prevent automated tests from accessing the production database.
if (
    process.env.NODE_ENV === 'test' &&
    !process.env.FIRESTORE_EMULATOR_HOST
) {
    throw new Error(
        'Firestore Emulator is required for automated database testing.'
    );
}

// Use an isolated project for emulator testing.
const projectId = process.env.FIRESTORE_EMULATOR_HOST
    ? 'demo-cybershield'
    : 'cybershield-albano';

// Cloud Run uses its assigned runtime service account
// through Application Default Credentials.
const db = new Firestore({
    projectId
});

const incidentsCollection = db.collection('incidents');

module.exports = { db, incidentsCollection };