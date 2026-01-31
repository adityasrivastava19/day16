const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Data File Path
const DATA_FILE = path.join(__dirname, 'data', 'complaints.json');

// Routes

// Serve Home Page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Serve Admin Page
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

// Serve Status Page
app.get('/status', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'status.html'));
});

// API: Get All Complaints
app.get('/api/complaints', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }
        res.json(JSON.parse(data || '[]'));
    });
});

// API: Get Complaints by Student ID
app.get('/api/status/:studentId', (req, res) => {
    const studentId = req.params.studentId;
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }
        const complaints = JSON.parse(data || '[]');
        const studentComplaints = complaints.filter(c => c.studentId === studentId);
        res.json(studentComplaints);
    });
});

// API: Update Complaint Status
app.post('/api/update-status', (req, res) => {
    const { id, status } = req.body;
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }
        let complaints = JSON.parse(data || '[]');
        let updated = false;

        complaints = complaints.map(c => {
            if (c.id === id) {
                c.status = status;
                updated = true;
            }
            return c;
        });

        fs.writeFile(DATA_FILE, JSON.stringify(complaints, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to save data' });
            }
            res.status(200).json({ message: 'Status updated successfully' });
        });
    });
});

// API: Submit Complaint
app.post('/submit-complaint', (req, res) => {
    const newComplaint = req.body;

    // Add timestamp, ID, and initial status
    newComplaint.date = new Date().toLocaleString();
    newComplaint.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    newComplaint.status = 'Pending';

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }

        const complaints = JSON.parse(data || '[]');
        complaints.push(newComplaint);

        fs.writeFile(DATA_FILE, JSON.stringify(complaints, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to save data' });
            }
            res.status(200).json({ message: 'Complaint submitted successfully' });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
