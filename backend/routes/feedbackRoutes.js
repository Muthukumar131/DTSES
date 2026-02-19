const express = require('express');
const router = express.Router();
const { submitFeedback, getAdminAnalytics, getCourseFeedback, getCourseAnalytics } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('student'), submitFeedback);
router.get('/analytics', protect, authorize('admin'), getAdminAnalytics);
router.get('/course/:courseId', protect, authorize('teacher'), getCourseFeedback);
router.get('/course/:courseId/analytics', protect, authorize('teacher'), getCourseAnalytics);

module.exports = router;
