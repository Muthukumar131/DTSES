const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const User = require('./models/User');
const Course = require('./models/Course');
const Feedback = require('./models/Feedback');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`.cyan.underline);

        // 1. Find the student
        const student = await User.findOne({ name: 'sudharsan' }); // Name from screenshot
        if (!student) {
            console.log('Student "sudharsan" not found. Listing all students:');
            const students = await User.find({ role: 'student' });
            console.log(students.map(s => `${s.name} (${s._id})`));
            process.exit();
        }
        console.log(`Found Student: ${student.name} (${student._id})`);

        // 2. Find Feedbacks for this student
        const feedbacks = await Feedback.find({ studentId: student._id });
        console.log(`Found ${feedbacks.length} feedbacks for this student.`);

        feedbacks.forEach(f => {
            console.log(`\nFeedback ID: ${f._id}`);
            console.log(`  Course ID: ${f.courseId} (Type: ${typeof f.courseId}, Constructor: ${f.courseId.constructor.name})`);
            console.log(`  Student ID: ${f.studentId} (Type: ${typeof f.studentId})`);
            console.log(`  Ratings:`, f.ratings);
        });

        // 3. Find Courses and check ID match
        if (feedbacks.length > 0) {
            const courseId = feedbacks[0].courseId;
            const course = await Course.findById(courseId);
            if (course) {
                console.log(`\nLinked Course: ${course.courseName} (${course._id})`);
                console.log(`  Match? ${course._id.equals(courseId)}`);
            } else {
                console.log(`\nCourse with ID ${courseId} NOT FOUND.`);
            }
        }

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

connectDB();
