const db = require('../config/db');

const UserModel = {
  findByEmail: (email) =>
    db.query('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]),

  findById: (id) =>
    db.query('SELECT id, name, email, role, department_id FROM users WHERE id = ?', [id]),

  create: (name, email, hashedPassword, role, department_id = null) =>
    db.query(
      'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role, department_id]
    ),

  updatePassword: (id, hashedPassword) =>
    db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]),

  update: (id, name, department_id) =>
    db.query('UPDATE users SET name = ?, department_id = ? WHERE id = ?', [name, department_id, id]),

  delete: (id) =>
    db.query('DELETE FROM users WHERE id = ?', [id]),

  setActive: (id, status) =>
    db.query('UPDATE users SET is_active = ? WHERE id = ?', [status, id])
};

module.exports = UserModel;
