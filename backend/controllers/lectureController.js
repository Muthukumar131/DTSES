const Lecture = require('../models/Lecture');
const LectureEngagement = require('../models/LectureEngagement');

// @desc    Create a new lecture
// @route   POST /api/lectures
// @access  Private
const createLecture = async (req, res) => {
    try {
        const { courseId, title, type, content } = req.body;
        let fileUrl = null;

        if (req.file) {
            fileUrl = `/uploads/${req.file.filename}`;
        }

        const lecture = await Lecture.create({
            courseId,
            title,
            type,
            content,
            fileUrl
        });

        res.status(201).json(lecture);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get lectures for a course
// @route   GET /api/lectures/course/:courseId
// @access  Private
const getLecturesByCourse = async (req, res) => {
    try {
        const lectures = await Lecture.find({ courseId: req.params.courseId });
        res.status(200).json(lectures);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Log engagement (time, rating, comment)
// @route   POST /api/lectures/:lectureId/engage
// @access  Private
const logEngagement = async (req, res) => {
    try {
        const { courseId, timeSpent, rating, comment } = req.body;
        const studentId = req.user.id; // Assuming protect middleware puts user on req
        const lectureId = req.params.lectureId;

        // Check if engagement already exists
        let engagement = await LectureEngagement.findOne({ studentId, lectureId });

        if (engagement) {
            // Update existing record (add time, override rating/comment if provided)
            engagement.timeSpent += Number(timeSpent) || 0;
            if (rating) engagement.rating = Number(rating);
            if (comment) engagement.comment = comment;
            await engagement.save();
        } else {
            // Create new record
            engagement = await LectureEngagement.create({
                studentId,
                lectureId,
                courseId,
                timeSpent: Number(timeSpent) || 0,
                rating: rating ? Number(rating) : undefined,
                comment
            });
        }

        res.status(200).json(engagement);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get analytics for a course's lectures
// @route   GET /api/lectures/course/:courseId/analytics
// @access  Private (Teacher)
const getLectureAnalytics = async (req, res) => {
    try {
        const courseId = req.params.courseId;

        // 1. Get all lectures for the course
        const lectures = await Lecture.find({ courseId });

        // 2. Aggregate engagement data per lecture
        const analytics = await Promise.all(lectures.map(async (lecture) => {
            const engagements = await LectureEngagement.find({ lectureId: lecture._id }).populate('studentId', 'name email');

            const totalStudents = engagements.length;
            const totalTime = engagements.reduce((sum, eng) => sum + eng.timeSpent, 0);
            const avgTimeSpent = totalStudents > 0 ? totalTime / totalStudents : 0;

            const ratedEngagements = engagements.filter(eng => eng.rating);
            const totalRating = ratedEngagements.reduce((sum, eng) => sum + eng.rating, 0);
            const avgRating = ratedEngagements.length > 0 ? totalRating / ratedEngagements.length : 0;

            return {
                lecture,
                totalStudents,
                totalTime,
                avgTimeSpent,
                avgRating,
                engagements // Includes student details and comments
            };
        }));

        res.status(200).json(analytics);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createLecture,
    getLecturesByCourse,
    logEngagement,
    getLectureAnalytics
};
