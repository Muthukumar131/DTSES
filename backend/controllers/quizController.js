const Quiz = require('../models/Quiz');
const QuizSubmission = require('../models/QuizSubmission');

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private (Teacher)
const createQuiz = async (req, res) => {
    try {
        const { courseId, title, questions } = req.body;

        const quiz = await Quiz.create({
            courseId,
            title,
            questions
        });

        res.status(201).json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
const getQuizzesByCourse = async (req, res) => {
    try {
        // Find quizzes and determine if the current student has submitted them
        const quizzes = await Quiz.find({ courseId: req.params.courseId });
        const studentId = req.user.id;

        const quizzesWithSubmissionStatus = await Promise.all(quizzes.map(async (quiz) => {
            const submission = await QuizSubmission.findOne({ quizId: quiz._id, studentId });
            return {
                ...quiz.toObject(),
                hasSubmitted: !!submission,
                score: submission ? submission.score : null,
                total: submission ? submission.total : null
            };
        }));

        res.status(200).json(quizzesWithSubmissionStatus);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Submit a quiz
// @route   POST /api/quizzes/:quizId/submit
// @access  Private (Student)
const submitQuiz = async (req, res) => {
    try {
        const { courseId, answers } = req.body; // answers: object { questionIndex: selectedOptionIndex }
        const studentId = req.user.id;
        const quizId = req.params.quizId;

        // Check if already submitted
        const existingSubmission = await QuizSubmission.findOne({ studentId, quizId });
        if (existingSubmission) {
            return res.status(400).json({ message: 'Quiz already submitted' });
        }

        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        // Calculate score
        let score = 0;
        quiz.questions.forEach((q, index) => {
            if (answers[index] === q.correctOptionIndex) {
                score += 1;
            }
        });

        const submission = await QuizSubmission.create({
            studentId,
            quizId,
            courseId,
            score,
            total: quiz.questions.length
        });

        res.status(200).json({ score, total: quiz.questions.length, submission });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createQuiz,
    getQuizzesByCourse,
    submitQuiz
};
