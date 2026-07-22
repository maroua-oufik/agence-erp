const { pool } = require('../config/db');

function computeTotals(items, tauxTva) {
  const montantHt = items.reduce((sum, it) => sum + Number(it.quantite) * Number(it.prix_unitaire), 0);
  const montantTva = (montantHt * Number(tauxTva)) / 100;
  const montantTtc = montantHt + montantTva;
  return {
    montantHt: Number(montantHt.toFixed(2)),
    montantTva: Number(montantTva.toFixed(2)),
    montantTtc: Number(montantTtc.toFixed(2)),
  };
}

const InvoiceModel = {
  async findAll({ search, statut, client_id, page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(i.numero LIKE ? OR c.entreprise LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (statut) {
      conditions.push('i.statut = ?');
      params.push(statut);
    }
    if (client_id) {
      conditions.push('i.client_id = ?');
      params.push(client_id);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT i.*, c.entreprise AS client_nom
       FROM invoices i JOIN clients c ON i.client_id = c.id
       ${where} ORDER BY i.created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM invoices i ${where}`, params);

    return { data: rows, total: countRows[0].total };
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT i.*, c.entreprise, c.contact_principal, c.email AS client_email,
              c.adresse, c.ville, c.pays
       FROM invoices i JOIN clients c ON i.client_id = c.id WHERE i.id = ?`,
      [id]
    );
    if (!rows[0]) return null;

    const [items] = await pool.query(
      'SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY ordre ASC, id ASC',
      [id]
    );
    return { ...rows[0], items };
  },

  async create(data, numero, userId) {
    const { client_id, quote_id, date_emission, date_echeance, statut, taux_tva, items } = data;
    const tauxTva = taux_tva ?? 20;
    const { montantHt, montantTva, montantTtc } = computeTotals(items, tauxTva);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.query(
        `INSERT INTO invoices (numero, client_id, quote_id, date_emission, date_echeance, statut,
         taux_tva, montant_ht, montant_tva, montant_ttc, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          numero,
          client_id,
          quote_id || null,
          date_emission,
          date_echeance || null,
          statut || 'en_attente',
          tauxTva,
          montantHt,
          montantTva,
          montantTtc,
          userId,
        ]
      );
      const invoiceId = result.insertId;

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const totalLigne = Number(it.quantite) * Number(it.prix_unitaire);
        await conn.query(
          `INSERT INTO invoice_items (invoice_id, description, quantite, prix_unitaire, total_ligne, ordre)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [invoiceId, it.description, it.quantite, it.prix_unitaire, totalLigne, i]
        );
      }

      await conn.commit();
      return this.findById(invoiceId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async update(id, data) {
    const { client_id, date_emission, date_echeance, statut, taux_tva, items } = data;
    const tauxTva = taux_tva ?? 20;
    const { montantHt, montantTva, montantTtc } = computeTotals(items, tauxTva);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        `UPDATE invoices SET client_id = ?, date_emission = ?, date_echeance = ?, statut = ?,
         taux_tva = ?, montant_ht = ?, montant_tva = ?, montant_ttc = ? WHERE id = ?`,
        [client_id, date_emission, date_echeance || null, statut, tauxTva, montantHt, montantTva, montantTtc, id]
      );

      await conn.query('DELETE FROM invoice_items WHERE invoice_id = ?', [id]);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const totalLigne = Number(it.quantite) * Number(it.prix_unitaire);
        await conn.query(
          `INSERT INTO invoice_items (invoice_id, description, quantite, prix_unitaire, total_ligne, ordre)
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
    await pool.query('UPDATE invoices SET statut = ? WHERE id = ?', [statut, id]);
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM invoices WHERE id = ?', [id]);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM invoices');
    return rows[0].total;
  },

  async sumChiffreAffaires() {
    const [rows] = await pool.query(
      `SELECT COALESCE(SUM(montant_ttc), 0) AS total FROM invoices WHERE statut IN ('emise')`
    );
    return rows[0].total;
  },

  async monthlyEvolution() {
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(date_emission, '%Y-%m') AS mois, COUNT(*) AS total, COALESCE(SUM(montant_ttc),0) AS montant
       FROM invoices GROUP BY mois ORDER BY mois ASC LIMIT 12`
    );
    return rows;
  },

  async findLateUnflagged() {
    const [rows] = await pool.query(
      `SELECT i.*, c.entreprise AS client_nom FROM invoices i
       JOIN clients c ON i.client_id = c.id
       WHERE i.date_echeance < CURDATE() AND i.statut = 'emise'`
    );
    return rows;
  },

  async markOverdue() {
    await pool.query(
      `UPDATE invoices SET statut = 'en_retard'
       WHERE date_echeance < CURDATE() AND statut = 'emise'`
    );
  },
};

module.exports = InvoiceModel;
