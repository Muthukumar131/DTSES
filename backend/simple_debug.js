const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Course = require('./models/Course');
const Feedback = require('./models/Feedback');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);

        // 1. Find the student
        console.log('--- Looking for Student "sudharsan" ---');
        const student = await User.findOne({ name: 'sudharsan' });

        if (!student) {
            console.log('Student "sudharsan" not found.');
            const allStudents = await User.find({ role: 'student' });
            console.log('Available students:', allStudents.map(s => s.name));
            process.exit();
        }
        console.log(`Found Student: ${student.name} (${student._id})`);

        // 2. Find Feedbacks for this student
        console.log('\n--- Looking for Feedbacks ---');
        const feedbacks = await Feedback.find({ studentId: student._id });
        console.log(`Found ${feedbacks.length} feedbacks for this student.`);

        feedbacks.forEach(f => {
            console.log(`\nFeedback ID: ${f._id}`);
            console.log(`  Course ID: ${f.courseId}`);
            console.log(`  Student ID: ${f.studentId}`);
            console.log(`  Ratings:`, f.ratings);
        });

        // 3. Check all feedbacks in system to see if they exist under a different ID
        if (feedbacks.length === 0) {
            console.log('\n--- Checking ALL Feedbacks in DB ---');
            const allFeedbacks = await Feedback.find();
            console.log(`Total feedbacks in DB: ${allFeedbacks.length}`);
            allFeedbacks.forEach(f => {
                console.log(`  Feedback ${f._id} - Student: ${f.studentId} / Course: ${f.courseId}`);
            });
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

connectDB();
