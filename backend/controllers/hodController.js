const db = require('../config/db');

const getDepartmentStats = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    if (!deptId) return res.status(400).json({ message: 'HOD has no department assigned. Ask admin to set it.' });

    const [[dept]] = await db.query('SELECT * FROM departments WHERE id=?', [deptId]);
    const [[{ count: teacherCount }]] = await db.query('SELECT COUNT(*) AS count FROM teachers WHERE department_id=?', [deptId]);
    const [[{ count: studentCount }]] = await db.query(`
      SELECT COUNT(*) AS count FROM students s JOIN branches b ON s.branch_id=b.id WHERE b.department_id=?`, [deptId]);
    const [[{ count: feedbackCount }]] = await db.query(`
      SELECT COUNT(f.id) AS count FROM feedback f
      JOIN assignments a ON f.assignment_id=a.id JOIN teachers t ON a.teacher_id=t.id
      WHERE t.department_id=?`, [deptId]);
    const [[{ avg }]] = await db.query(`
      SELECT AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS avg
      FROM feedback f JOIN assignments a ON f.assignment_id=a.id
      JOIN teachers t ON a.teacher_id=t.id WHERE t.department_id=?`, [deptId]);

    res.json({
      department: dept,
      teacherCount, studentCount, feedbackCount,
      avgRating: avg ? parseFloat(avg).toFixed(2) : '0.00'
    });
  } catch (err) {
    console.error('[HOD] getDeptStats:', err.message);
    res.status(500).json({ message: 'Failed to get department stats', error: err.message });
  }
};

const getTeacherPerformance = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    const [rows] = await db.query(`
      SELECT u.name AS teacher_name, t.id, t.employee_id, t.designation,
        COUNT(DISTINCT a.id) AS subjects_assigned,
        COUNT(f.id) AS total_responses,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS avg_rating
      FROM teachers t
      JOIN users u ON t.user_id=u.id
      LEFT JOIN assignments a ON a.teacher_id=t.id
      LEFT JOIN feedback f ON f.assignment_id=a.id
      WHERE t.department_id=?
      GROUP BY t.id ORDER BY avg_rating DESC`, [deptId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get teacher performance', error: err.message });
  }
};

const getSubjectWiseReport = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    const [rows] = await db.query(`
      SELECT sub.name AS subject_name, sub.code, sub.semester,
             u.name AS teacher_name, a.section, a.academic_year,
             COUNT(f.id) AS response_count,
             AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS avg_rating
      FROM subjects sub
      JOIN assignments a ON a.subject_id=sub.id
      JOIN teachers t ON a.teacher_id=t.id
      JOIN users u ON t.user_id=u.id
      LEFT JOIN feedback f ON f.assignment_id=a.id
      WHERE sub.department_id=?
      GROUP BY a.id ORDER BY sub.semester, sub.name`, [deptId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get subject report', error: err.message });
  }
};

const getDetailedTeacherReport = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    const [teacher] = await db.query(`
      SELECT t.*, u.name, u.email FROM teachers t JOIN users u ON t.user_id=u.id
      WHERE t.id=? AND t.department_id=?`, [req.params.teacher_id, deptId]);
    if (!teacher.length) return res.status(403).json({ message: 'Access denied or teacher not found' });

    const [perSubject] = await db.query(`
      SELECT sub.name AS subject_name, sub.code, a.section, a.semester, a.academic_year,
        COUNT(f.id) AS response_count,
        AVG(f.q1) AS avg_q1, AVG(f.q2) AS avg_q2, AVG(f.q3) AS avg_q3,
        AVG(f.q4) AS avg_q4, AVG(f.q5) AS avg_q5, AVG(f.q6) AS avg_q6,
        AVG(f.q7) AS avg_q7, AVG(f.q8) AS avg_q8, AVG(f.q9) AS avg_q9,
        AVG(f.q10) AS avg_q10,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS overall_avg
      FROM assignments a
      JOIN subjects sub ON a.subject_id=sub.id
      LEFT JOIN feedback f ON f.assignment_id=a.id
      WHERE a.teacher_id=? GROUP BY a.id`, [req.params.teacher_id]);

    res.json({ teacher: teacher[0], perSubject });
  } catch (err) {
    res.status(500).json({ message: 'Failed to get teacher detail', error: err.message });
  }
};

module.exports = { getDepartmentStats, getTeacherPerformance, getSubjectWiseReport, getDetailedTeacherReport };
