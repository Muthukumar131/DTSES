const asyncHandler = require('express-async-handler');
const Course = require('../models/Course');

const Feedback = require('../models/Feedback');

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (Teacher)
const createCourse = asyncHandler(async (req, res) => {
    if (!req.body.courseName || !req.body.strategyType) {
        res.status(400);
        throw new Error('Please add all fields');
    }

    const course = await Course.create({
        teacherId: req.user.id,
        courseName: req.body.courseName,
        strategyType: req.body.strategyType
    });

    res.status(200).json(course);
});

// @desc    Get courses for logged in teacher
// @route   GET /api/courses
// @access  Private (Teacher)
const getTeacherCourses = asyncHandler(async (req, res) => {
    const courses = await Course.find({ teacherId: req.user.id });
    res.status(200).json(courses);
});

// @desc    Get all courses (For students) with feedback status
// @route   GET /api/courses/all
// @access  Private
const getAllCourses = asyncHandler(async (req, res) => {
    // Get all courses and populate teacher details
    const courses = await Course.find().populate('teacherId', 'name email').lean();

    // Filter out courses where teacherId is null (e.g., teacher deleted or bad data)
    const validCourses = courses.filter(course => course.teacherId != null);

    // Get feedbacks submitted by this student
    console.log(`Checking feedback for student: ${req.user.id}`);
    const feedbacks = await Feedback.find({ studentId: req.user.id });
    console.log(`Found ${feedbacks.length} feedbacks for this student.`);

    // Create a Set of course IDs that the student has already rated
    const feedbackCourseIds = new Set(feedbacks.map(f => f.courseId.toString()));
    console.log('Courses with feedback:', Array.from(feedbackCourseIds));

    // Add 'hasSubmitted' flag to each course
    const coursesWithStatus = validCourses.map(course => {
        const isSubmitted = feedbackCourseIds.has(course._id.toString());
        // console.log(`Course ${course.courseName} (${course._id}): submitted=${isSubmitted}`);
        return {
            ...course,
            hasSubmitted: isSubmitted
        };
    });

    res.status(200).json(coursesWithStatus);
});

module.exports = {
    createCourse,
    getTeacherCourses,
    getAllCourses
};
