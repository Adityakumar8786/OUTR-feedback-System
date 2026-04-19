const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getTeacherProfile, getTeacherOverallStats, getTeacherFeedback } = require('../controllers/teacherController');

router.use(verifyToken, requireRole('teacher'));

router.get('/profile',              getTeacherProfile);
router.get('/stats',                getTeacherOverallStats);
router.get('/feedback/:assignment_id', getTeacherFeedback);

module.exports = router;
