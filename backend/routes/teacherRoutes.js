const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getTeacherProfile, getTeacherAssignments, getTeacherFeedback, getTeacherOverallStats } = require('../controllers/teacherController');

router.use(verifyToken, requireRole('teacher'));

router.get('/profile', getTeacherProfile);
router.get('/assignments', getTeacherAssignments);
router.get('/stats', getTeacherOverallStats);
router.get('/feedback/:assignment_id', getTeacherFeedback);

module.exports = router;
