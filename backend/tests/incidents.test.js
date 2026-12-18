// AI-generated test cases using ChatGPT for CyberShield.
// Tests cover API functionality, input validation,
// incident classification, retrieval, and status tracking.

// AI-assisted token verification mock; no production authentication calls.
jest.mock('firebase-admin/auth', () => ({
    getAuth: () => ({
        verifyIdToken: jest.fn(async token => {
            if (token !== 'test-valid-token') {
                throw new Error('Invalid test token');
            }
            return { uid: 'test-analyst', email: 'analyst@cybershield.example', role: 'analyst' };
        })
    })
}));

const request = require('supertest');
const app = require('../server');
const { db, incidentsCollection } = require('../firestore');

const validIncident = {
    title: 'Suspicious Login Attempt',
    description: 'Multiple failed authentication attempts detected.',
    type: 'Unauthorized Access',
    severity: 'High'
};

describe('CyberShield API', () => {
    // AI-assisted cleanup for isolated database testing.
    beforeEach(async () => {
        if (
            process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8081' ||
            db.projectId !== 'demo-cybershield'
        ) {
            throw new Error('Unsafe database cleanup prevented');
        }

        const snapshot = await incidentsCollection.get();

        await Promise.all(
            snapshot.docs.map(doc => doc.ref.delete())
        );
    });

    afterAll(async () => {
        await db.terminate();
    });

    test('Health endpoint returns healthy status', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('healthy');
        expect(response.body.application).toBe('CyberShield');
    });

    test('Successfully reports a cybersecurity incident', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(response.statusCode).toBe(201);
        expect(response.body.title).toBe(validIncident.title);
        expect(response.body.type).toBe(validIncident.type);
        expect(response.body.severity).toBe('High');
        expect(response.body.status).toBe('Open');
        expect(response.body.id).toBeDefined();
    });

    test('Rejects incidents with missing required fields', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Valid title, description, severity, and incident type are required'
        );
    });

    test('Rejects invalid severity classifications', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                ...validIncident,
                severity: 'Invalid'
            });

        expect(response.statusCode).toBe(400);
    });

    // AI-assisted incident type validation tests.
    test('Rejects incidents with a missing incident type', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                title: validIncident.title,
                description: validIncident.description,
                severity: validIncident.severity
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Valid title, description, severity, and incident type are required'
        );
    });

    test('Rejects invalid incident type classifications', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                ...validIncident,
                type: 'Invalid'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Valid title, description, severity, and incident type are required'
        );
    });

    test('Successfully retrieves reported incidents', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .get('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token');

        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: created.body.id,
                    title: validIncident.title,
                    type: validIncident.type
                })
            ])
        );
    });

    test('Successfully updates investigation status', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ status: 'Investigating' });

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('Investigating');
        expect(response.body.type).toBe(validIncident.type);
    });

    test('Rejects invalid investigation statuses', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ status: 'Invalid' });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Invalid incident status'
        );
    });

    test('Returns an error for a nonexistent incident', async () => {
        const response = await request(app)
            .patch('/api/incidents/999999')
            .set('Authorization', 'Bearer test-valid-token')
            .send({ status: 'Resolved' });

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Incident not found');
    });

    // AI-assisted investigation findings tests.

    test('Initializes new incidents with empty investigation findings', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(response.statusCode).toBe(201);
        expect(response.body.findings).toBe('');
    });

    test('Successfully saves investigation findings', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const findings = 'Reviewed authentication logs and identified suspicious login activity.';

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ findings });

        expect(response.statusCode).toBe(200);
        expect(response.body.findings).toBe(findings);
        expect(response.body.status).toBe('Open');
        expect(response.body.updatedAt).toBeDefined();
    });

    test('Successfully updates existing investigation findings', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const initial = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                findings: 'Initial investigation completed.'
            });

        expect(initial.statusCode).toBe(200);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                findings: 'Additional evidence reviewed and documented.'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.findings).toBe(
            'Additional evidence reviewed and documented.'
        );
    });

    test('Updates investigation status and findings simultaneously', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                status: 'Investigating',
                findings: 'Security logs are under review.'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('Investigating');
        expect(response.body.findings).toBe(
            'Security logs are under review.'
        );
    });

    test('Persists investigation findings in Firestore', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const findings = 'Evidence collected and investigation documented.';

        const updated = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ findings });

        expect(updated.statusCode).toBe(200);

        const stored = await incidentsCollection
            .doc(created.body.id)
            .get();

        expect(stored.exists).toBe(true);
        expect(stored.data().findings).toBe(findings);

        const response = await request(app)
            .get('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token');

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: created.body.id,
                    findings
                })
            ])
        );
    });

    test('Rejects non-text investigation findings', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ findings: 12345 });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Investigation findings must be text and cannot exceed 5000 characters'
        );
    });

    test('Rejects investigation findings exceeding 5000 characters', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ findings: 'a'.repeat(5001) });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Investigation findings must be text and cannot exceed 5000 characters'
        );
    });

    test('Rejects empty incident update requests', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Provide a valid status or investigation findings'
        );
    });

    test('Allows analysts to clear investigation findings', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token')
            .send(validIncident);

        expect(created.statusCode).toBe(201);

        const initial = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({
                findings: 'Initial investigation notes.'
            });

        expect(initial.statusCode).toBe(200);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .set('Authorization', 'Bearer test-valid-token')
            .send({ findings: '' });

        expect(response.statusCode).toBe(200);
        expect(response.body.findings).toBe('');
    });

    // AI-assisted authentication boundary tests.
    test('Rejects incident retrieval without authentication', async () => {
        const response = await request(app).get('/api/incidents');
        expect(response.statusCode).toBe(401);
    });

    test('Rejects malformed authorization headers', async () => {
        const response = await request(app).get('/api/incidents')
            .set('Authorization', 'Basic test-valid-token');
        expect(response.statusCode).toBe(401);
    });

    test('Rejects invalid authentication tokens', async () => {
        const response = await request(app).get('/api/incidents')
            .set('Authorization', 'Bearer invalid-token');
        expect(response.statusCode).toBe(401);
    });

    test('Rejects unauthorized incident creation', async () => {
        const response = await request(app).post('/api/incidents').send(validIncident);
        expect(response.statusCode).toBe(401);
        expect((await incidentsCollection.get()).empty).toBe(true);
    });

    test('Rejects unauthorized incident modification', async () => {
        const created = await request(app).post('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token').send(validIncident);
        expect(created.statusCode).toBe(201);
        const response = await request(app).patch(`/api/incidents/${created.body.id}`)
            .send({ status: 'Resolved' });
        expect(response.statusCode).toBe(401);
        const stored = await incidentsCollection.doc(created.body.id).get();
        expect(stored.data().status).toBe('Open');
    });

    test('Allows incident retrieval with a verified test identity', async () => {
        const response = await request(app).get('/api/incidents')
            .set('Authorization', 'Bearer test-valid-token');
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });
});