const db = require('../config/db');

const getTeacherProfile = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.*, u.name, u.email, d.name as department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      JOIN departments d ON t.department_id = d.id
      WHERE t.user_id = ?
    `, [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Teacher not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getTeacherAssignments = async (req, res) => {
  try {
    const [teacher] = await db.query('SELECT id FROM teachers WHERE user_id = ?', [req.user.id]);
    if (teacher.length === 0) return res.status(404).json({ message: 'Teacher not found' });
    const [assignments] = await db.query(`
      SELECT a.*, s.name as subject_name, s.code as subject_code,
             b.name as branch_name, b.code as branch_code
      FROM assignments a
      JOIN subjects s ON a.subject_id = s.id
      JOIN branches b ON a.branch_id = b.id
      WHERE a.teacher_id = ?
      ORDER BY a.academic_year DESC, a.semester DESC
    `, [teacher[0].id]);
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getTeacherFeedback = async (req, res) => {
  const { assignment_id } = req.params;
  try {
    const [teacher] = await db.query('SELECT id FROM teachers WHERE user_id = ?', [req.user.id]);
    if (teacher.length === 0) return res.status(404).json({ message: 'Teacher not found' });
    const [assignment] = await db.query('SELECT * FROM assignments WHERE id = ? AND teacher_id = ?', [assignment_id, teacher[0].id]);
    if (assignment.length === 0) return res.status(403).json({ message: 'Access denied' });
    const [stats] = await db.query(`
      SELECT 
        COUNT(*) as response_count,
        AVG(q1) as avg_q1, AVG(q2) as avg_q2, AVG(q3) as avg_q3,
        AVG(q4) as avg_q4, AVG(q5) as avg_q5, AVG(q6) as avg_q6,
        AVG(q7) as avg_q7, AVG(q8) as avg_q8, AVG(q9) as avg_q9,
        AVG(q10) as avg_q10,
        AVG((q1+q2+q3+q4+q5+q6+q7+q8+q9+q10)/10) as overall_avg
      FROM feedback WHERE assignment_id = ?
    `, [assignment_id]);
    const [comments] = await db.query(
      'SELECT comment, submitted_at FROM feedback WHERE assignment_id = ? AND comment IS NOT NULL ORDER BY submitted_at DESC',
      [assignment_id]
    );
    res.json({ stats: stats[0], comments });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getTeacherOverallStats = async (req, res) => {
  try {
    const [teacher] = await db.query('SELECT id FROM teachers WHERE user_id = ?', [req.user.id]);
    if (teacher.length === 0) return res.status(404).json({ message: 'Teacher not found' });
    const [overall] = await db.query(`
      SELECT 
        COUNT(DISTINCT f.id) as total_responses,
        COUNT(DISTINCT a.id) as total_subjects,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as overall_avg
      FROM assignments a
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE a.teacher_id = ?
    `, [teacher[0].id]);
    const [perSubject] = await db.query(`
      SELECT s.name as subject_name, s.code, a.section, a.semester, a.academic_year,
        COUNT(f.id) as response_count,
        AVG((f.q1+f.q2+f.q3+f.q4+f.q5+f.q6+f.q7+f.q8+f.q9+f.q10)/10) as avg_rating, a.id as assignment_id
      FROM assignments a
      JOIN subjects s ON a.subject_id = s.id
      LEFT JOIN feedback f ON f.assignment_id = a.id
      WHERE a.teacher_id = ?
      GROUP BY a.id ORDER BY avg_rating DESC
    `, [teacher[0].id]);
    res.json({ overall: overall[0], perSubject });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getTeacherProfile, getTeacherAssignments, getTeacherFeedback, getTeacherOverallStats };
