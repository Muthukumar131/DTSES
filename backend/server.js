const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/lectures', require('./routes/lectureRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));

// Serve uploads folder static
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve frontend statically
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.get(/.*/, (req, res) => {
    // Exclude API routes from returning index.html
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return res.status(404).json({ message: 'Not Found' });
    res.sendFile(path.resolve(__dirname, '../frontend/dist/index.html'));
});
app.use((err, req, res, next) => {
    const statusCode = res.statusCode ? res.statusCode : 500;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

app.listen(port, () => console.log(`Server started on port ${port}`));
