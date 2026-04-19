const db = require('../config/db');

const FeedbackModel = {
  findByStudentAndAssignment: (studentId, assignmentId, windowId) =>
    db.query(
      'SELECT id FROM feedback WHERE student_id = ? AND assignment_id = ? AND window_id = ?',
      [studentId, assignmentId, windowId]
    ),

  findSubmittedByStudent: (studentId, windowId) =>
    db.query(
      'SELECT assignment_id FROM feedback WHERE student_id = ? AND window_id = ?',
      [studentId, windowId]
    ),

  create: (studentId, assignmentId, windowId, ratings, comment) =>
    db.query(
      `INSERT INTO feedback
       (student_id, assignment_id, window_id, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [studentId, assignmentId, windowId, ...ratings, comment || null]
    ),

  getStatsByAssignment: (assignmentId) =>
    db.query(`
      SELECT
        COUNT(*) AS response_count,
        AVG(q1) AS avg_q1, AVG(q2) AS avg_q2, AVG(q3) AS avg_q3,
        AVG(q4) AS avg_q4, AVG(q5) AS avg_q5, AVG(q6) AS avg_q6,
        AVG(q7) AS avg_q7, AVG(q8) AS avg_q8, AVG(q9) AS avg_q9,
        AVG(q10) AS avg_q10,
        AVG((q1+q2+q3+q4+q5+q6+q7+q8+q9+q10)/10) AS overall_avg
      FROM feedback
      WHERE assignment_id = ?
    `, [assignmentId]),

  getCommentsByAssignment: (assignmentId) =>
    db.query(
      'SELECT comment, submitted_at FROM feedback WHERE assignment_id = ? AND comment IS NOT NULL ORDER BY submitted_at DESC',
      [assignmentId]
    ),

  getCountByTeacherDepartment: (departmentId) =>
    db.query(`
      SELECT COUNT(f.id) AS count
      FROM feedback f
      JOIN assignments a ON f.assignment_id = a.id
      JOIN teachers t ON a.teacher_id = t.id
      WHERE t.department_id = ?
    `, [departmentId]),

  getOverallCount: () =>
    db.query('SELECT COUNT(*) AS count FROM feedback'),

  getOverallAvg: () =>
    db.query('SELECT AVG((q1+q2+q3+q4+q5+q6+q7+q8+q9+q10)/10) AS overall_avg FROM feedback')
};

module.exports = FeedbackModel;
