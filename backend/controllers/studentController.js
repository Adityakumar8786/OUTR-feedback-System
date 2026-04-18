const db = require('../config/db');

const getStudentProfile = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, u.name, u.email, b.name as branch_name, b.code as branch_code,
             d.name as department_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN branches b ON s.branch_id = b.id
      JOIN departments d ON b.department_id = d.id
      WHERE s.user_id = ?
    `, [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Student profile not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getStudentSubjects = async (req, res) => {
  try {
    const [student] = await db.query('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    if (student.length === 0) return res.status(404).json({ message: 'Student not found' });
    const s = student[0];
    const [activeWindow] = await db.query(
      'SELECT * FROM feedback_window WHERE is_open = 1 AND semester = ? ORDER BY created_at DESC LIMIT 1',
      [s.semester]
    );
    const [assignments] = await db.query(`
      SELECT a.*, s2.name as subject_name, s2.code as subject_code, s2.credits,
             u.name as teacher_name, t.designation
      FROM assignments a
      JOIN subjects s2 ON a.subject_id = s2.id
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      WHERE a.branch_id = ? AND a.section = ? AND a.semester = ?
    `, [s.branch_id, s.section, s.semester]);
    const windowId = activeWindow.length > 0 ? activeWindow[0].id : null;
    let submittedIds = [];
    if (windowId) {
      const [submitted] = await db.query(
        'SELECT assignment_id FROM feedback WHERE student_id = ? AND window_id = ?',
        [s.id, windowId]
      );
      submittedIds = submitted.map(r => r.assignment_id);
    }
    const enriched = assignments.map(a => ({
      ...a,
      feedbackSubmitted: submittedIds.includes(a.id),
      windowOpen: activeWindow.length > 0,
      windowId
    }));
    res.json({ assignments: enriched, window: activeWindow[0] || null });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const submitFeedback = async (req, res) => {
  const { assignment_id, window_id, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, comment } = req.body;
  if (!assignment_id || !window_id) return res.status(400).json({ message: 'Assignment and window required' });
  const ratings = [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10];
  for (const r of ratings) {
    if (!r || r < 1 || r > 5) return res.status(400).json({ message: 'All 10 questions must be rated 1-5' });
  }
  try {
    const [student] = await db.query('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    if (student.length === 0) return res.status(404).json({ message: 'Student not found' });
    const [window] = await db.query('SELECT * FROM feedback_window WHERE id = ? AND is_open = 1', [window_id]);
    if (window.length === 0) return res.status(400).json({ message: 'Feedback window is not open' });
    const [existing] = await db.query(
      'SELECT id FROM feedback WHERE student_id = ? AND assignment_id = ? AND window_id = ?',
      [student[0].id, assignment_id, window_id]
    );
    if (existing.length > 0) return res.status(409).json({ message: 'Feedback already submitted for this subject' });
    await db.query(
      `INSERT INTO feedback (student_id, assignment_id, window_id, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [student[0].id, assignment_id, window_id, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, comment || null]
    );
    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Feedback already submitted' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getStudentProfile, getStudentSubjects, submitFeedback };
