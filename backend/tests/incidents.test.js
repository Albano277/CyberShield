// AI-generated test cases using ChatGPT for CyberShield.
// Tests cover API functionality, input validation,
// incident classification, retrieval, and status tracking.

// AI-assisted token verification mock; no production authentication calls.
jest.mock('firebase-admin/auth', () => ({
    getAuth: () => ({
        verifyIdToken: jest.fn(async token => {
            const identities = {
                'test-valid-token': 'test-analyst',
                'test-admin-token': 'test-admin',
                'test-unknown-token': 'test-unknown',
                'test-other-token': 'test-other'
            };
            const uid = identities[token];
            if (!uid) throw new Error('Invalid test token');
            return { uid, email: `${uid}@cybershield.example` };
        })
    })
}));

const request = require('supertest');
const app = require('../server');
const { db, incidentsCollection, usersCollection } = require('../firestore');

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
        const users = await usersCollection.get();
        await Promise.all(users.docs.map(doc => doc.ref.delete()));
        await Promise.all([
            usersCollection.doc('test-admin').set({ role: 'admin', email: 'admin@cybershield.example' }),
            usersCollection.doc('test-analyst').set({ role: 'analyst', email: 'analyst@cybershield.example' }),
            usersCollection.doc('test-other').set({ role: 'analyst', email: 'other@cybershield.example' })
        ]);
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

    // AI-assisted RBAC regression and authorization boundary tests.
    const admin = 'Bearer test-admin-token';
    const analyst = 'Bearer test-valid-token';
    const other = 'Bearer test-other-token';
    const unknown = 'Bearer test-unknown-token';

    async function createIncident(token = analyst) {
        const response = await request(app).post('/api/incidents')
            .set('Authorization', token).send(validIncident);
        expect(response.statusCode).toBe(201);
        return response.body;
    }

    test('Returns approved user role from Firestore', async () => {
        const response = await request(app).get('/api/me').set('Authorization', admin);
        expect(response.statusCode).toBe(200);
        expect(response.body.role).toBe('admin');
    });

    test('Denies authenticated users without approved roles', async () => {
        for (const path of ['/api/me', '/api/incidents', '/api/admin/users']) {
            expect((await request(app).get(path).set('Authorization', unknown)).statusCode).toBe(403);
        }
        expect((await request(app).post('/api/incidents').set('Authorization', unknown).send(validIncident)).statusCode).toBe(403);
    });

    test('Automatically assigns analyst reports to the reporting analyst', async () => {
        const incident = await createIncident();
        expect(incident.assignedTo).toBe('test-analyst');
        expect(incident.createdBy).toBe('test-analyst');
    });

    test('Administrator sees all incidents while analyst sees only assigned incidents', async () => {
        const own = await createIncident();
        await createIncident(other);
        const unassigned = await createIncident(admin);
        expect(unassigned.assignedTo).toBeNull();
        const all = await request(app).get('/api/incidents').set('Authorization', admin);
        const restricted = await request(app).get('/api/incidents').set('Authorization', analyst);
        expect(all.statusCode).toBe(200);
        expect(all.body).toHaveLength(3);
        expect(restricted.statusCode).toBe(200);
        expect(restricted.body.map(record => record.id)).toEqual([own.id]);
    });

    test('Analyst cannot update another analyst or unassigned incident', async () => {
        for (const incident of [await createIncident(other), await createIncident(admin)]) {
            const response = await request(app).patch(`/api/incidents/${incident.id}`)
                .set('Authorization', analyst).send({ status: 'Resolved', findings: 'Denied update' });
            expect(response.statusCode).toBe(403);
            const stored = (await incidentsCollection.doc(incident.id).get()).data();
            expect(stored.status).toBe('Open');
            expect(stored.findings).toBe('');
        }
    });

    test('Administrator can update any investigation', async () => {
        const incident = await createIncident(other);
        const response = await request(app).patch(`/api/incidents/${incident.id}`)
            .set('Authorization', admin).send({ status: 'Resolved' });
        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('Resolved');
    });

    test('Administrator can list approved users but analyst cannot', async () => {
        const response = await request(app).get('/api/admin/users').set('Authorization', admin);
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(3);
        expect((await request(app).get('/api/admin/users').set('Authorization', analyst)).statusCode).toBe(403);
    });

    test('Administrator can change another user role and change is enforced', async () => {
        const response = await request(app).patch('/api/admin/users/test-other')
            .set('Authorization', admin).send({ role: 'admin' });
        expect(response.statusCode).toBe(200);
        expect((await usersCollection.doc('test-other').get()).data().role).toBe('admin');
        expect((await request(app).get('/api/admin/users').set('Authorization', other)).statusCode).toBe(200);
    });

    test('Analyst cannot change roles and administrator cannot change own role', async () => {
        expect((await request(app).patch('/api/admin/users/test-other').set('Authorization', analyst).send({ role: 'admin' })).statusCode).toBe(403);
        expect((await request(app).patch('/api/admin/users/test-admin').set('Authorization', admin).send({ role: 'analyst' })).statusCode).toBe(403);
        expect((await usersCollection.doc('test-other').get()).data().role).toBe('analyst');
    });

    test('Rejects invalid roles and unknown role management targets', async () => {
        expect((await request(app).patch('/api/admin/users/test-other').set('Authorization', admin).send({ role: 'owner' })).statusCode).toBe(400);
        expect((await request(app).patch('/api/admin/users/test-unknown').set('Authorization', admin).send({ role: 'analyst' })).statusCode).toBe(404);
    });

    test('Administrator can assign, reassign and remove investigation access', async () => {
        const incident = await createIncident(admin);
        const path = `/api/admin/incidents/${incident.id}/assignment`;
        for (const assignedTo of ['test-analyst', 'test-other', null]) {
            const response = await request(app).patch(path).set('Authorization', admin).send({ assignedTo });
            expect(response.statusCode).toBe(200);
            expect(response.body.assignedTo).toBe(assignedTo);
            expect((await incidentsCollection.doc(incident.id).get()).data().assignedTo).toBe(assignedTo);
            const list = await request(app).get('/api/incidents').set('Authorization', analyst);
            expect(list.statusCode).toBe(200);
            expect(list.body.map(record => record.id)).toEqual(assignedTo === 'test-analyst' ? [incident.id] : []);
        }
        expect((await request(app).patch(`/api/incidents/${incident.id}`).set('Authorization', analyst).send({ status: 'Resolved' })).statusCode).toBe(403);
    });

    test('Rejects analyst assignment attempts and invalid assignment targets', async () => {
        const incident = await createIncident();
        const path = `/api/admin/incidents/${incident.id}/assignment`;
        expect((await request(app).patch(path).set('Authorization', analyst).send({ assignedTo: 'test-other' })).statusCode).toBe(403);
        for (const assignedTo of ['test-unknown', 'test-admin', '', 'invalid/path']) {
            expect((await request(app).patch(path).set('Authorization', admin).send({ assignedTo })).statusCode).toBe(400);
        }
        expect((await incidentsCollection.doc(incident.id).get()).data().assignedTo).toBe('test-analyst');
    });
});
