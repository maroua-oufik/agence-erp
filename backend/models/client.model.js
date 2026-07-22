const { pool } = require('../config/db');

const ClientModel = {
  async findAll({ search, page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    let where = '';
    const params = [];

    if (search) {
      where = 'WHERE entreprise LIKE ? OR contact_principal LIKE ? OR email LIKE ?';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [rows] = await pool.query(
      `SELECT * FROM clients ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM clients ${where}`, params);

    return { data: rows, total: countRows[0].total };
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM clients WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create(data, userId) {
    const { entreprise, contact_principal, email, telephone, adresse, ville, pays } = data;
    const [result] = await pool.query(
      `INSERT INTO clients (entreprise, contact_principal, email, telephone, adresse, ville, pays, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [entreprise, contact_principal, email, telephone, adresse, ville, pays, userId]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const { entreprise, contact_principal, email, telephone, adresse, ville, pays } = data;
    await pool.query(
      `UPDATE clients SET entreprise = ?, contact_principal = ?, email = ?, telephone = ?,
      adresse = ?, ville = ?, pays = ? WHERE id = ?`,
      [entreprise, contact_principal, email, telephone, adresse, ville, pays, id]
    );
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM clients WHERE id = ?', [id]);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM clients');
    return rows[0].total;
  },
};

module.exports = ClientModel;
