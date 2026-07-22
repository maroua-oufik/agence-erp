const { pool } = require('../config/db');

const NotificationModel = {
  async findAllForUser(userId, { onlyUnread = false } = {}) {
    let query = 'SELECT * FROM notifications WHERE (user_id = ? OR user_id IS NULL)';
    const params = [userId];
    if (onlyUnread) {
      query += ' AND lue = 0';
    }
    query += ' ORDER BY created_at DESC LIMIT 50';
    const [rows] = await pool.query(query, params);
    return rows;
  },

  async create({ user_id, type, titre, message, entite_type, entite_id }) {
    const [result] = await pool.query(
      `INSERT INTO notifications (user_id, type, titre, message, entite_type, entite_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id || null, type, titre, message || null, entite_type || null, entite_id || null]
    );
    return result.insertId;
  },

  async markAsRead(id) {
    await pool.query('UPDATE notifications SET lue = 1 WHERE id = ?', [id]);
  },

  async markAllAsRead(userId) {
    await pool.query('UPDATE notifications SET lue = 1 WHERE user_id = ? OR user_id IS NULL', [userId]);
  },

  async existsForEntity(type, entite_type, entite_id) {
    const [rows] = await pool.query(
      'SELECT id FROM notifications WHERE type = ? AND entite_type = ? AND entite_id = ?',
      [type, entite_type, entite_id]
    );
    return rows.length > 0;
  },
};

module.exports = NotificationModel;
