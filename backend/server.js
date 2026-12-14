const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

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

// In-memory incident storage
const incidents = [];
let nextId = 1;

// Get all reported incidents
app.get('/api/incidents', (req, res) => {
    res.status(200).json(incidents);
});

// Report a new cybersecurity incident
app.post('/api/incidents', (req, res) => {
    const { title, description, severity } = req.body || {};

    if (
        typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim() ||
        !['Low', 'Medium', 'High', 'Critical'].includes(severity)
    ) {
        return res.status(400).json({
            message: 'Valid title, description, and severity are required'
        });
    }

    const incident = {
        id: nextId++,
        title: title.trim(),
        description: description.trim(),
        severity,
        status: 'Open',
        createdAt: new Date().toISOString()
    };

    incidents.push(incident);
    res.status(201).json(incident);
});

// Update an incident status
app.patch('/api/incidents/:id', (req, res) => {
    const incident = incidents.find(
        item => item.id === Number(req.params.id)
    );

    if (!incident) {
        return res.status(404).json({
            message: 'Incident not found'
        });
    }

    const { status } = req.body || {};
    const validStatuses = ['Open', 'Investigating', 'Resolved'];

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            message: 'Invalid incident status'
        });
    }

    incident.status = status;
    res.status(200).json(incident);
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
