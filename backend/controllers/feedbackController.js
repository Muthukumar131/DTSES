const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');

// @desc    Submit feedback for a course
// @route   POST /api/feedback
// @access  Private (Student)
const submitFeedback = asyncHandler(async (req, res) => {
    const { courseId, ratings, comment } = req.body;

    console.log('--- Submit Feedback Request ---');
    console.log('User:', req.user.id);
    console.log('Body:', req.body);

    if (!courseId || !ratings) {
        res.status(400);
        throw new Error('Please add course ID and ratings');
    }

    // Calculate Scores
    const engagementScoreRaw = (ratings.interaction + ratings.engagement) / 2;
    const clarityScoreRaw = (ratings.clarity + ratings.usefulness) / 2;
    const learningOutcomeRaw = ratings.satisfaction;

    const engagementScore = engagementScoreRaw * 20; // 5 * 20 = 100
    const clarityScore = clarityScoreRaw * 20;
    const learningOutcomeScore = learningOutcomeRaw * 20;

    const seiScore = (0.3 * engagementScore) + (0.3 * clarityScore) + (0.4 * learningOutcomeScore);

    // Sentiment Analysis Logic
    let sentiment = 'Neutral';
    if (comment) {
        const lowerComment = comment.toLowerCase();
        const positiveWords = ['good', 'great', 'excellent', 'amazing', 'happy', 'love', 'best', 'useful'];
        const negativeWords = ['bad', 'poor', 'confusing', 'boring', 'hard', 'terrible', 'worst', 'useless'];

        let score = 0;
        positiveWords.forEach(word => { if (lowerComment.includes(word)) score++; });
        negativeWords.forEach(word => { if (lowerComment.includes(word)) score--; });

        if (score > 0) sentiment = 'Positive';
        else if (score < 0) sentiment = 'Negative';
    }

    const feedback = await Feedback.create({
        studentId: req.user.id,
        courseId,
        ratings,
        comment,
        calculatedScores: {
            engagementScore,
            clarityScore,
            learningOutcomeScore,
            seiScore
        },
        sentiment
    });

    res.status(201).json(feedback);
});

// @desc    Get analytics for admin dashboard
// @route   GET /api/feedback/analytics
// @access  Private (Admin)
const getAdminAnalytics = asyncHandler(async (req, res) => {
    // Aggregate data by Strategy Type
    const pipeline = [
        {
            $lookup: {
                from: 'courses',
                localField: 'courseId',
                foreignField: '_id',
                as: 'course'
            }
        },
        {
            $unwind: '$course'
        },
        {
            $group: {
                _id: '$course.strategyType',
                avgSEI: { $avg: '$calculatedScores.seiScore' },
                avgEngagement: { $avg: '$calculatedScores.engagementScore' },
                avgClarity: { $avg: '$calculatedScores.clarityScore' },
                avgLearning: { $avg: '$calculatedScores.learningOutcomeScore' },
                feedbackCount: { $sum: 1 },
                positiveSentiment: {
                    $sum: { $cond: [{ $eq: ['$sentiment', 'Positive'] }, 1, 0] }
                },
                negativeSentiment: {
                    $sum: { $cond: [{ $eq: ['$sentiment', 'Negative'] }, 1, 0] }
                },
                neutralSentiment: {
                    $sum: { $cond: [{ $eq: ['$sentiment', 'Neutral'] }, 1, 0] }
                }
            }
        }
    ];

    const analytics = await Feedback.aggregate(pipeline);

    // AI Suggestion Logic
    const suggestions = [];
    analytics.forEach(item => {
        if (item.avgEngagement < 60) {
            suggestions.push({
                strategy: item._id,
                type: 'Engagement',
                message: `Engagement in ${item._id} is low (${item.avgEngagement.toFixed(1)}%). Suggest increasing interactive sessions or gamification elements.`
            });
        }
        if (item.avgClarity < 60) {
            suggestions.push({
                strategy: item._id,
                type: 'Clarity',
                message: `Clarity in ${item._id} is low (${item.avgClarity.toFixed(1)}%). Suggest reviewing material structure and explanation techniques.`
            });
        }
        if (item.avgLearning < 60) {
            suggestions.push({
                strategy: item._id,
                type: 'Learning Outcome',
                message: `Learning Outcome in ${item._id} is low (${item.avgLearning.toFixed(1)}%). Suggest adding more practical assignments or case studies.`
            });
        }
    });

    res.status(200).json({ analytics, suggestions });
});

// @desc    Get feedback for a specific course (Teacher only)
// @route   GET /api/feedback/course/:courseId
// @access  Private (Teacher)
const getCourseFeedback = asyncHandler(async (req, res) => {
    const courseId = req.params.courseId;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
        res.status(400);
        throw new Error('Invalid course ID');
    }

    // Check if the user is the teacher of this course
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (!course) {
        res.status(404);
        throw new Error('Course not found');
    }

    if (course.teacherId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Not authorized to view feedback for this course');
    }

    console.log(`Fetching feedback for course: ${courseId}`);
    const feedbacks = await Feedback.find({ courseId: new mongoose.Types.ObjectId(courseId) })
        .populate('studentId', 'name email')
        .sort({ createdAt: -1 });

    console.log(`Found ${feedbacks.length} feedbacks`);
    res.status(200).json(feedbacks);
});

// @desc    Get analytics for a specific course (Teacher)
// @route   GET /api/feedback/course/:courseId/analytics
// @access  Private (Teacher)
const getCourseAnalytics = asyncHandler(async (req, res) => {
    const courseId = req.params.courseId;
    const mongoose = require('mongoose');

    // Check if user is teacher
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (!course) {
        res.status(404);
        throw new Error('Course not found');
    }

    if (course.teacherId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Not authorized');
    }

    const pipeline = [
        {
            $match: { courseId: new mongoose.Types.ObjectId(courseId) }
        },
        {
            $group: {
                _id: '$courseId',
                avgSEI: { $avg: '$calculatedScores.seiScore' },
                avgEngagement: { $avg: '$calculatedScores.engagementScore' },
                avgClarity: { $avg: '$calculatedScores.clarityScore' },
                avgLearning: { $avg: '$calculatedScores.learningOutcomeScore' },
                feedbackCount: { $sum: 1 },
                positiveSentiment: {
                    $sum: { $cond: [{ $eq: ['$sentiment', 'Positive'] }, 1, 0] }
                },
                negativeSentiment: {
                    $sum: { $cond: [{ $eq: ['$sentiment', 'Negative'] }, 1, 0] }
                },
                neutralSentiment: {
                    $sum: { $cond: [{ $eq: ['$sentiment', 'Neutral'] }, 1, 0] }
                }
            }
        }
    ];

    const analytics = await Feedback.aggregate(pipeline);

    if (analytics.length === 0) {
        return res.status(200).json({
            avgSEI: 0, avgEngagement: 0, avgClarity: 0, avgLearning: 0,
            feedbackCount: 0, positiveSentiment: 0, negativeSentiment: 0, neutralSentiment: 0
        });
    }

    res.status(200).json(analytics[0]);
});

module.exports = {
    submitFeedback,
    getAdminAnalytics,
    getCourseFeedback,
    getCourseAnalytics
};
