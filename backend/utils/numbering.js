// Génère un numéro séquentiel du type DEV-2026-0001 / FAC-2026-0001
async function generateNumero(pool, table, prefix) {
  const year = new Date().getFullYear();
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count FROM ${table} WHERE numero LIKE ?`,
    [`${prefix}-${year}-%`]
  );
  const nextIndex = (rows[0].count || 0) + 1;
  const padded = String(nextIndex).padStart(4, '0');
  return `${prefix}-${year}-${padded}`;
}

module.exports = { generateNumero };
