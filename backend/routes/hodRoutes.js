const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getDepartmentStats, getTeacherPerformance, getSubjectWiseReport, getDetailedTeacherReport } = require('../controllers/hodController');

router.use(verifyToken, requireRole('hod'));

router.get('/stats',              getDepartmentStats);
router.get('/teachers',           getTeacherPerformance);
router.get('/subjects',           getSubjectWiseReport);
router.get('/teachers/:teacher_id', getDetailedTeacherReport);

module.exports = router;
