const db = require('../config/db');

const getStudentProfile = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.id, s.roll_number, s.year, s.semester, s.section,
             u.name, u.email,
             b.name AS branch_name, b.code AS branch_code,
             d.name AS department_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN branches b ON s.branch_id = b.id
      JOIN departments d ON b.department_id = d.id
      WHERE s.user_id = ?`, [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Student profile not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('[STUDENT] getProfile:', err.message);
    res.status(500).json({ message: 'Failed to get profile', error: err.message });
  }
};

const getStudentSubjects = async (req, res) => {
  try {
    const [students] = await db.query('SELECT * FROM students WHERE user_id=?', [req.user.id]);
    if (!students.length) return res.status(404).json({ message: 'Student not found' });
    const s = students[0];

    const [windowRows] = await db.query(
      'SELECT * FROM feedback_window WHERE is_open=1 AND semester=? ORDER BY created_at DESC LIMIT 1',
      [s.semester]);
    const activeWindow = windowRows[0] || null;

    const [assignments] = await db.query(`
      SELECT a.id, a.section, a.semester, a.academic_year,
             sub.name AS subject_name, sub.code AS subject_code, sub.credits,
             u.name AS teacher_name, t.designation
      FROM assignments a
      JOIN subjects sub ON a.subject_id = sub.id
      JOIN teachers t ON a.teacher_id = t.id
      JOIN users u ON t.user_id = u.id
      WHERE a.branch_id=? AND a.section=? AND a.semester=?`,
      [s.branch_id, s.section, s.semester]);

    let submittedIds = [];
    if (activeWindow) {
      const [submitted] = await db.query(
        'SELECT assignment_id FROM feedback WHERE student_id=? AND window_id=?',
        [s.id, activeWindow.id]);
      submittedIds = submitted.map(r => r.assignment_id);
    }

    const enriched = assignments.map(a => ({
      ...a,
      feedbackSubmitted: submittedIds.includes(a.id),
      windowOpen: !!activeWindow,
      windowId: activeWindow ? activeWindow.id : null
    }));

    res.json({ assignments: enriched, window: activeWindow });
  } catch (err) {
    console.error('[STUDENT] getSubjects:', err.message);
    res.status(500).json({ message: 'Failed to get subjects', error: err.message });
  }
};

const submitFeedback = async (req, res) => {
  const { assignment_id, window_id, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, comment } = req.body;
  if (!assignment_id || !window_id)
    return res.status(400).json({ message: 'Assignment and window ID are required' });

  const ratings = [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10];
  for (let i = 0; i < ratings.length; i++) {
    const v = parseInt(ratings[i]);
    if (!v || v < 1 || v > 5)
      return res.status(400).json({ message: `Question ${i + 1} must be rated 1–5` });
  }

  try {
    const [students] = await db.query('SELECT id FROM students WHERE user_id=?', [req.user.id]);
    if (!students.length) return res.status(404).json({ message: 'Student not found' });
    const studentId = students[0].id;

    const [win] = await db.query('SELECT id FROM feedback_window WHERE id=? AND is_open=1', [window_id]);
    if (!win.length) return res.status(400).json({ message: 'Feedback window is closed' });

    const [existing] = await db.query(
      'SELECT id FROM feedback WHERE student_id=? AND assignment_id=? AND window_id=?',
      [studentId, assignment_id, window_id]);
    if (existing.length) return res.status(409).json({ message: 'You have already submitted feedback for this subject' });

    await db.query(
      `INSERT INTO feedback (student_id,assignment_id,window_id,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,comment)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [studentId, assignment_id, window_id,
       parseInt(q1), parseInt(q2), parseInt(q3), parseInt(q4), parseInt(q5),
       parseInt(q6), parseInt(q7), parseInt(q8), parseInt(q9), parseInt(q10),
       comment || null]);

    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'Feedback already submitted for this subject' });
    console.error('[STUDENT] submitFeedback:', err.message);
    res.status(500).json({ message: 'Failed to submit feedback', error: err.message });
  }
};

module.exports = { getStudentProfile, getStudentSubjects, submitFeedback };
