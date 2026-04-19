const db = require('../config/db');

const FeedbackWindowModel = {
  findAll: () =>
    db.query(`
      SELECT fw.*, u.name AS created_by_name
      FROM feedback_window fw
      JOIN users u ON fw.created_by = u.id
      ORDER BY fw.created_at DESC
    `),

  findById: (id) =>
    db.query('SELECT * FROM feedback_window WHERE id = ?', [id]),

  findActiveBySemester: (semester) =>
    db.query(
      'SELECT * FROM feedback_window WHERE is_open = 1 AND semester = ? ORDER BY created_at DESC LIMIT 1',
      [semester]
    ),

  findAnyActive: () =>
    db.query('SELECT * FROM feedback_window WHERE is_open = 1 ORDER BY created_at DESC LIMIT 1'),

  create: (title, semester, academicYear, startDate, endDate, createdBy) =>
    db.query(
      'INSERT INTO feedback_window (title, is_open, start_date, end_date, semester, academic_year, created_by) VALUES (?, 0, ?, ?, ?, ?, ?)',
      [title, startDate || null, endDate || null, semester, academicYear, createdBy]
    ),

  toggle: (id, newStatus) =>
    db.query('UPDATE feedback_window SET is_open = ? WHERE id = ?', [newStatus, id]),

  delete: (id) =>
    db.query('DELETE FROM feedback_window WHERE id = ?', [id])
};

module.exports = FeedbackWindowModel;
