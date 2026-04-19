const db = require('../config/db');

const getTeacherProfile = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.id, t.employee_id, t.designation,
             u.name, u.email, d.name AS department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      WHERE t.user_id = ?`, [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Teacher profile not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get profile', error: err.message });
  }
};

const getTeacherOverallStats = async (req, res) => {
  try {
    const [t] = await db.query('SELECT id FROM teachers WHERE user_id=?', [req.user.id]);
    if (!t.length) return res.status(404).json({ message: 'Teacher not found' });
    const teacherId = t[0].id;

    const [[overall]] = await db.query(`
      SELECT COUNT(DISTINCT f.id) AS total_responses,
             COUNT(DISTINCT a.id) AS total_subjects,
             AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS overall_avg
      FROM assignments a LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE a.teacher_id=?`, [teacherId]);

    const [perSubject] = await db.query(`
      SELECT a.id AS assignment_id, a.section, a.semester, a.academic_year,
             sub.name AS subject_name, sub.code,
             COUNT(f.id) AS response_count,
             AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) AS avg_rating
      FROM assignments a
      JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE a.teacher_id=?
      GROUP BY a.id ORDER BY avg_rating DESC`, [teacherId]);

    res.json({ overall, perSubject });
  } catch (err) {
    res.status(500).json({ message: 'Failed to get stats', error: err.message });
  }
};

const getTeacherFeedback = async (req, res) => {
  try {
    const [t] = await db.query('SELECT id FROM teachers WHERE user_id=?', [req.user.id]);
    if (!t.length) return res.status(404).json({ message: 'Teacher not found' });

    const [a] = await db.query('SELECT id FROM assignments WHERE id=? AND teacher_id=?',
      [req.params.assignment_id, t[0].id]);
    if (!a.length) return res.status(403).json({ message: 'Access denied' });

    const [[stats]] = await db.query(`
      SELECT COUNT(*) AS response_count,
        AVG(q1) AS avg_q1, AVG(q2) AS avg_q2, AVG(q3) AS avg_q3,
        AVG(q4) AS avg_q4, AVG(q5) AS avg_q5, AVG(q6) AS avg_q6,
        AVG(q7) AS avg_q7, AVG(q8) AS avg_q8, AVG(q9) AS avg_q9,
        AVG(q10) AS avg_q10,
        AVG((q1+q2+q3+q4+q5+q6+q7+q8+q9+q10)/10) AS overall_avg
      FROM feedback WHERE assignment_id=?`, [req.params.assignment_id]);

    const [comments] = await db.query(
      'SELECT comment, submitted_at FROM feedback WHERE assignment_id=? AND comment IS NOT NULL ORDER BY submitted_at DESC',
      [req.params.assignment_id]);

    res.json({ stats, comments });
  } catch (err) {
    res.status(500).json({ message: 'Failed to get feedback', error: err.message });
  }
};

module.exports = { getTeacherProfile, getTeacherOverallStats, getTeacherFeedback };
