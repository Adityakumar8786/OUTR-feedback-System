const db = require('../config/db');

const getDepartmentStats = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    if (!deptId) return res.status(400).json({ message: 'HOD has no department assigned' });
    const [dept] = await db.query('SELECT * FROM departments WHERE id = ?', [deptId]);
    const [teacherCount] = await db.query('SELECT COUNT(*) as count FROM teachers WHERE department_id = ?', [deptId]);
    const [studentCount] = await db.query(`
      SELECT COUNT(*) as count FROM students s
      JOIN branches b ON s.branch_id = b.id WHERE b.department_id = ?
    `, [deptId]);
    const [feedbackCount] = await db.query(`
      SELECT COUNT(f.id) as count FROM feedback f
      JOIN assignments a ON f.assignment_id = a.id
      JOIN teachers t ON a.teacher_id = t.id
      WHERE t.department_id = ?
    `, [deptId]);
    const [avgRating] = await db.query(`
      SELECT AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as avg
      FROM feedback f
      JOIN assignments a ON f.assignment_id = a.id
      JOIN teachers t ON a.teacher_id = t.id
      WHERE t.department_id = ?
    `, [deptId]);
    res.json({
      department: dept[0],
      teacherCount: teacherCount[0].count,
      studentCount: studentCount[0].count,
      feedbackCount: feedbackCount[0].count,
      avgRating: avgRating[0].avg ? parseFloat(avgRating[0].avg).toFixed(2) : 0
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getTeacherPerformance = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    const [rows] = await db.query(`
      SELECT u.name as teacher_name, t.employee_id, t.designation,
        COUNT(DISTINCT a.id) as subjects_assigned,
        COUNT(f.id) as total_responses,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as avg_rating,
        AVG(f.q1) as teaching_clarity,
        AVG(f.q5) as subject_knowledge,
        AVG(f.q9) as student_interaction
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN assignments a ON a.teacher_id = t.id
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE t.department_id = ?
      GROUP BY t.id ORDER BY avg_rating DESC
    `, [deptId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getSubjectWiseReport = async (req, res) => {
  try {
    const deptId = req.user.department_id;
    const [rows] = await db.query(`
      SELECT s.name as subject_name, s.code, s.semester,
        u.name as teacher_name,
        a.section, a.academic_year,
        COUNT(f.id) as response_count,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as avg_rating
      FROM subjects s
      JOIN assignments a ON a.subject_id = s.id
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE s.department_id = ?
      GROUP BY a.id ORDER BY s.semester, s.name
    `, [deptId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getDetailedTeacherReport = async (req, res) => {
  const { teacher_id } = req.params;
  try {
    const deptId = req.user.department_id;
    const [teacher] = await db.query(`
      SELECT t.*, u.name, u.email FROM teachers t JOIN users u ON t.user_id = u.id
      WHERE t.id = ? AND t.department_id = ?
    `, [teacher_id, deptId]);
    if (teacher.length === 0) return res.status(403).json({ message: 'Access denied' });
    const [perSubject] = await db.query(`
      SELECT s.name as subject_name, s.code, a.section, a.semester, a.academic_year,
        COUNT(f.id) as response_count,
        AVG(f.q1) as avg_q1, AVG(f.q2) as avg_q2, AVG(f.q3) as avg_q3,
        AVG(f.q4) as avg_q4, AVG(f.q5) as avg_q5, AVG(f.q6) as avg_q6,
        AVG(f.q7) as avg_q7, AVG(f.q8) as avg_q8, AVG(f.q9) as avg_q9,
        AVG(f.q10) as avg_q10,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as overall_avg
      FROM assignments a
      JOIN subjects s ON a.subject_id = s.id
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE a.teacher_id = ?
      GROUP BY a.id
    `, [teacher_id]);
    res.json({ teacher: teacher[0], perSubject });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getDepartmentStats, getTeacherPerformance, getSubjectWiseReport, getDetailedTeacherReport };
