const mongoose = require('mongoose');

const feedbackSchema = mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Course'
    },
    ratings: {
        clarity: { type: Number, required: true, min: 1, max: 5 },
        engagement: { type: Number, required: true, min: 1, max: 5 },
        interaction: { type: Number, required: true, min: 1, max: 5 },
        usefulness: { type: Number, required: true, min: 1, max: 5 },
        satisfaction: { type: Number, required: true, min: 1, max: 5 }
    },
    comment: {
        type: String,
        required: false
    },
    calculatedScores: {
        engagementScore: { type: Number },
        clarityScore: { type: Number },
        learningOutcomeScore: { type: Number },
        seiScore: { type: Number }
    },
    sentiment: {
        type: String,
        enum: ['Positive', 'Negative', 'Neutral'],
        default: 'Neutral'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Feedback', feedbackSchema);
