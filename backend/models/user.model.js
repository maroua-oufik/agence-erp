const { pool } = require('../config/db');

const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, nom, prenom, email, role, actif, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async findAll() {
    const [rows] = await pool.query(
      'SELECT id, nom, prenom, email, role, actif, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  async create({ nom, prenom, email, password, role }) {
    const [result] = await pool.query(
      'INSERT INTO users (nom, prenom, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [nom, prenom, email, password, role || 'employe']
    );
    return this.findById(result.insertId);
  },

  async update(id, { nom, prenom, email, role, actif }) {
    await pool.query(
      'UPDATE users SET nom = ?, prenom = ?, email = ?, role = ?, actif = ? WHERE id = ?',
      [nom, prenom, email, role, actif, id]
    );
    return this.findById(id);
  },

  async updatePassword(id, hashedPassword) {
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
  },

  async remove(id) {
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
  },
};

module.exports = UserModel;
