const { pool } = require('../config/db');

const ProjectModel = {
  async findAll({ search, statut, client_id, page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('p.nom LIKE ?');
      params.push(`%${search}%`);
    }
    if (statut) {
      conditions.push('p.statut = ?');
      params.push(statut);
    }
    if (client_id) {
      conditions.push('p.client_id = ?');
      params.push(client_id);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT p.*, c.entreprise AS client_nom
      FROM projects p JOIN clients c ON p.client_id = c.id
      ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM projects p ${where}`,
      params
    );

    return { data: rows, total: countRows[0].total };
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT p.*, c.entreprise AS client_nom
      FROM projects p JOIN clients c ON p.client_id = c.id WHERE p.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async create(data, userId) {
    const { nom, description, client_id, date_debut, date_fin_prevue, statut } = data;
    const [result] = await pool.query(
      `INSERT INTO projects (nom, description, client_id, date_debut, date_fin_prevue, statut, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nom, description, client_id, date_debut || null, date_fin_prevue || null, statut || 'en_attente', userId]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const { nom, description, client_id, date_debut, date_fin_prevue, statut } = data;
    await pool.query(
      `UPDATE projects SET nom = ?, description = ?, client_id = ?, date_debut = ?,
      date_fin_prevue = ?, statut = ? WHERE id = ?`,
      [nom, description, client_id, date_debut || null, date_fin_prevue || null, statut, id]
    );
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM projects WHERE id = ?', [id]);
  },

  async countByStatut() {
    const [rows] = await pool.query('SELECT statut, COUNT(*) AS total FROM projects GROUP BY statut');
    return rows;
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM projects');
    return rows[0].total;
  },
};

module.exports = ProjectModel;
