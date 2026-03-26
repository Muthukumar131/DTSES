const mongoose = require('mongoose');

const quizSchema = mongoose.Schema({
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Course'
    },
    title: {
        type: String,
        required: [true, 'Please add a quiz title']
    },
    questions: [
        {
            text: { type: String, required: true },
            options: [{ type: String, required: true }],
            correctOptionIndex: { type: Number, required: true }
        }
    ]
}, {
    timestamps: true
});

module.exports = mongoose.model('Quiz', quizSchema);
