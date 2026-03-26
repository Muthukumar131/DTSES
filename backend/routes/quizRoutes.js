const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    createQuiz,
    getQuizzesByCourse,
    submitQuiz
} = require('../controllers/quizController');

router.post('/', protect, createQuiz);
router.get('/course/:courseId', protect, getQuizzesByCourse);
router.post('/:quizId/submit', protect, submitQuiz);

module.exports = router;
