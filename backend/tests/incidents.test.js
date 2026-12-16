// AI-generated test cases using ChatGPT for CyberShield.
// Tests cover API functionality, input validation,
// incident retrieval, and investigation status tracking.

const request = require('supertest');
const app = require('../server');
const { db, incidentsCollection } = require('../firestore');
const validIncident = {
    title: 'Suspicious Login Attempt',
    description: 'Multiple failed authentication attempts detected.',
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
            .send(validIncident);

        expect(response.statusCode).toBe(201);
        expect(response.body.title).toBe(validIncident.title);
        expect(response.body.severity).toBe('High');
        expect(response.body.status).toBe('Open');
        expect(response.body.id).toBeDefined();
    });

    test('Rejects incidents with missing required fields', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Valid title, description, and severity are required'
        );
    });

    test('Rejects invalid severity classifications', async () => {
        const response = await request(app)
            .post('/api/incidents')
            .send({
                ...validIncident,
                severity: 'Invalid'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Successfully retrieves reported incidents', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .send(validIncident);

        const response = await request(app)
            .get('/api/incidents');

        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: created.body.id,
                    title: validIncident.title
                })
            ])
        );
    });

    test('Successfully updates investigation status', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .send(validIncident);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .send({ status: 'Investigating' });

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('Investigating');
    });

    test('Rejects invalid investigation statuses', async () => {
        const created = await request(app)
            .post('/api/incidents')
            .send(validIncident);

        const response = await request(app)
            .patch(`/api/incidents/${created.body.id}`)
            .send({ status: 'Invalid' });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Invalid incident status'
        );
    });

    test('Returns an error for a nonexistent incident', async () => {
        const response = await request(app)
            .patch('/api/incidents/999999')
            .send({ status: 'Resolved' });

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Incident not found');
    });

});