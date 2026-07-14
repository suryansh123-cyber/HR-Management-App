const express = require('express');
const cors = require('cors');

const app = express();
const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');

// Middleware
app.use(cors());
app.use(express.json());
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/onboarding', require('./routes/onboarding.routes'));
app.use('/api/leave', require('./routes/leave.routes'));
app.use('/api/tasks', require('./routes/task.routes'));
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

module.exports = app;
