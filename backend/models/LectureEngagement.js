const mongoose = require('mongoose');

const lectureEngagementSchema = mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    lectureId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Lecture'
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Course'
    },
    timeSpent: {
        type: Number,
        default: 0 // in seconds
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: false
    },
    comment: {
        type: String,
        required: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('LectureEngagement', lectureEngagementSchema);
