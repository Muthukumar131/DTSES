const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const User = require('./models/User');
const Course = require('./models/Course');
const Feedback = require('./models/Feedback');

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const log = (msg) => {
            console.log(msg);
            fs.appendFileSync('db_dump.txt', msg + '\n');
        };

        fs.writeFileSync('db_dump.txt', '--- DB DUMP START ---\n');

        // 1. Get ALL Users named sudharsan
        const users = await User.find({ name: 'sudharsan' });
        log(`Users named 'sudharsan': ${users.length}`);

        for (const u of users) {
            log(` - User: ${u.name}, ID: ${u._id}, Email: ${u.email}`);
        }

        // 2. Get ALL Courses
        const courses = await Course.find();
        log(`\nTotal Courses: ${courses.length}`);
        courses.forEach(c => log(` - Course: ${c.courseName}, ID: ${c._id}`));

        // 3. Iterate over users to find feedbacks
        for (const student of users) {
            log(`\n--- Checking Feedbacks for Student: ${student._id} ---`);
            const feedbacks = await Feedback.find({ studentId: student._id });
            log(`Feedbacks found: ${feedbacks.length}`);

            feedbacks.forEach(f => {
                log(`   Feedback ${f._id}: Course ${f.courseId}`);
            });
        }

        // 4. Dump ALL Feedbacks to find strays
        log('\n--- ALL FEEDBACKS IN DB ---');
        const allFeedbacks = await Feedback.find();
        allFeedbacks.forEach(f => {
            log(`Feedback ${f._id}: Student ${f.studentId}, Course ${f.courseId}`);
        });

        process.exit();
    } catch (e) {
        console.error(e);
        fs.writeFileSync('db_dump.txt', `ERROR: ${e.message}`);
        process.exit(1);
    }
};

run();
