const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const {
    createLecture,
    getLecturesByCourse,
    logEngagement,
    getLectureAnalytics
} = require('../controllers/lectureController');

// Set up multer for video uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Ensure this directory exists
    },
    filename: function (req, file, cb) {
        cb(null, 'lecture-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        const filetypes = /mp4|mkv|avi|mov/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb('Error: Videos Only!');
        }
    }
});

router.post('/', protect, upload.single('video'), createLecture);
router.get('/course/:courseId', protect, getLecturesByCourse);
router.post('/:lectureId/engage', protect, logEngagement);
router.get('/course/:courseId/analytics', protect, getLectureAnalytics);

module.exports = router;
