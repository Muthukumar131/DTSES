const mongoose = require('mongoose');

const courseSchema = mongoose.Schema({
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    courseName: {
        type: String,
        required: [true, 'Please add a course name']
    },
    strategyType: {
        type: String,
        enum: ['Lecture', 'Flipped Classroom', 'Gamified Learning', 'Project-Based Learning'],
        required: [true, 'Please select a teaching strategy']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Course', courseSchema);
