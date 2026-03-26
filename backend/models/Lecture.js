const mongoose = require('mongoose');

const lectureSchema = mongoose.Schema({
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Course'
    },
    title: {
        type: String,
        required: [true, 'Please add a lecture title']
    },
    type: {
        type: String,
        enum: ['Text', 'Video'],
        required: [true, 'Please select a lecture type']
    },
    content: {
        type: String,
        required: false // For Text lectures, or external URLs
    },
    fileUrl: {
        type: String,
        required: false // For uploaded videos
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Lecture', lectureSchema);
