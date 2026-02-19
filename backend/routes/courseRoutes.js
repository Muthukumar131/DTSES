const express = require('express');
const router = express.Router();
const { createCourse, getTeacherCourses, getAllCourses } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('teacher'), createCourse)
    .get(protect, authorize('teacher'), getTeacherCourses);

router.get('/all', protect, getAllCourses);

module.exports = router;
