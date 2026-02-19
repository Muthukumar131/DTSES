const mongoose = require('mongoose');
const Feedback = require('./backend/models/Feedback');
const Course = require('./backend/models/Course');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' }); // Adjust path if needed

const connectDB = async () => {
    try {
        // Hardcoding mongo URI if .env not picked up correctly or simple test
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dtses_db');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
};

const checkData = async () => {
    await connectDB();

    const feedbacks = await Feedback.find({});
    console.log(`Total Feedbacks: ${feedbacks.length}`);

    if (feedbacks.length > 0) {
        console.log('Sample Feedback:', JSON.stringify(feedbacks[0], null, 2));
        console.log('CourseId Type:', typeof feedbacks[0].courseId);
        console.log('CourseId Constructor:', feedbacks[0].courseId.constructor.name);
    } else {
        console.log('No feedbacks found.');
    }

    const courses = await Course.find({});
    console.log(`Total Courses: ${courses.length}`);
    if (courses.length > 0) {
        console.log('Sample Course ID:', courses[0]._id);
    }

    process.exit();
};

checkData();
