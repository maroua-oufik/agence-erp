const { pool } = require('../config/db');

function computeTotals(items, tauxTva) {
  const sousTotal = items.reduce((sum, it) => sum + Number(it.quantite) * Number(it.prix_unitaire), 0);
  const montantTva = (sousTotal * Number(tauxTva)) / 100;
  const totalTtc = sousTotal + montantTva;
  return {
    sousTotal: Number(sousTotal.toFixed(2)),
    montantTva: Number(montantTva.toFixed(2)),
    totalTtc: Number(totalTtc.toFixed(2)),
  };
}

const QuoteModel = {
  async findAll({ search, statut, client_id, page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(q.numero LIKE ? OR c.entreprise LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (statut) {
      conditions.push('q.statut = ?');
      params.push(statut);
    }
    if (client_id) {
      conditions.push('q.client_id = ?');
      params.push(client_id);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT q.*, c.entreprise AS client_nom
      FROM quotes q JOIN clients c ON q.client_id = c.id
      ${where} ORDER BY q.created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM quotes q ${where}`, params);

    return { data: rows, total: countRows[0].total };
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT q.*, c.entreprise, c.contact_principal, c.email AS client_email,
              c.adresse, c.ville, c.pays
      FROM quotes q JOIN clients c ON q.client_id = c.id WHERE q.id = ?`,
      [id]
    );
    if (!rows[0]) return null;

    const [items] = await pool.query(
      'SELECT * FROM quote_items WHERE quote_id = ? ORDER BY ordre ASC, id ASC',
      [id]
    );
    return { ...rows[0], items };
  },

  async create(data, numero, userId) {
    const { client_id, date_creation, date_expiration, statut, taux_tva, items } = data;
    const tauxTva = taux_tva ?? 20;
    const { sousTotal, montantTva, totalTtc } = computeTotals(items, tauxTva);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.query(
        `INSERT INTO quotes (numero, client_id, date_creation, date_expiration, statut,
        taux_tva, sous_total, montant_tva, total_ttc, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          numero,
          client_id,
          date_creation,
          date_expiration || null,
          statut || 'brouillon',
          tauxTva,
          sousTotal,
          montantTva,
          totalTtc,
          userId,
        ]
      );
      const quoteId = result.insertId;

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const totalLigne = Number(it.quantite) * Number(it.prix_unitaire);
        await conn.query(
          `INSERT INTO quote_items (quote_id, description, quantite, prix_unitaire, total_ligne, ordre)
          VALUES (?, ?, ?, ?, ?, ?)`,
          [quoteId, it.description, it.quantite, it.prix_unitaire, totalLigne, i]
        );
      }

      await conn.commit();
      return this.findById(quoteId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async update(id, data) {
    const { client_id, date_creation, date_expiration, statut, taux_tva, items } = data;
    const tauxTva = taux_tva ?? 20;
    const { sousTotal, montantTva, totalTtc } = computeTotals(items, tauxTva);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        `UPDATE quotes SET client_id = ?, date_creation = ?, date_expiration = ?, statut = ?,
         taux_tva = ?, sous_total = ?, montant_tva = ?, total_ttc = ? WHERE id = ?`,
        [client_id, date_creation, date_expiration || null, statut, tauxTva, sousTotal, montantTva, totalTtc, id]
      );

      await conn.query('DELETE FROM quote_items WHERE quote_id = ?', [id]);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const totalLigne = Number(it.quantite) * Number(it.prix_unitaire);
        await conn.query(
          `INSERT INTO quote_items (quote_id, description, quantite, prix_unitaire, total_ligne, ordre)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [id, it.description, it.quantite, it.prix_unitaire, totalLigne, i]
        );
      }

      await conn.commit();
      return this.findById(id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async updateStatut(id, statut) {
    await pool.query('UPDATE quotes SET statut = ? WHERE id = ?', [statut, id]);
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM quotes WHERE id = ?', [id]);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM quotes');
    return rows[0].total;
  },

  async countByStatut() {
    const [rows] = await pool.query('SELECT statut, COUNT(*) AS total FROM quotes GROUP BY statut');
    return rows;
  },

  async monthlyEvolution() {
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(date_creation, '%Y-%m') AS mois, COUNT(*) AS total
       FROM quotes GROUP BY mois ORDER BY mois ASC LIMIT 12`
    );
    return rows;
  },

  async findExpired() {
    const [rows] = await pool.query(
      `SELECT q.*, c.entreprise AS client_nom FROM quotes q
       JOIN clients c ON q.client_id = c.id
       WHERE q.date_expiration < CURDATE() AND q.statut IN ('envoye', 'brouillon')`
    );
    return rows;
  },
};

module.exports = QuoteModel;
