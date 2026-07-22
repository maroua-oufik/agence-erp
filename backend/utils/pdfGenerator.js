const PDFDocument = require('pdfkit');

/**
 * Génère un PDF de devis ou facture et le stream directement dans la réponse HTTP.
 * @param {object} res - réponse Express
 * @param {'devis'|'facture'} type
 * @param {object} doc - { numero, date, dateEcheanceOuExpiration, client, items, sousTotal, tva, tauxTva, total, statut }
 */
function streamDocumentPdf(res, type, doc) {
  const pdf = new PDFDocument({ margin: 50, size: 'A4' });
  const filename = `${doc.numero}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  pdf.pipe(res);

  const title = type === 'devis' ? 'DEVIS' : 'FACTURE';

  pdf.fontSize(20).text('Agence Web', { continued: true }).fontSize(10);
  pdf.moveDown();
  pdf.fontSize(18).text(title, { align: 'right' });
  pdf.fontSize(10).text(`N° ${doc.numero}`, { align: 'right' });
  pdf.text(`Date : ${doc.date}`, { align: 'right' });
  if (doc.dateEcheanceOuExpiration) {
    pdf.text(
      `${type === 'devis' ? "Date d'expiration" : "Date d'échéance"} : ${doc.dateEcheanceOuExpiration}`,
      { align: 'right' }
    );
  }
  pdf.text(`Statut : ${doc.statut}`, { align: 'right' });
  pdf.moveDown(2);

  pdf.fontSize(12).text('Client', { underline: true });
  pdf.fontSize(10).text(doc.client.entreprise || '');
  if (doc.client.contact_principal) pdf.text(doc.client.contact_principal);
  if (doc.client.email) pdf.text(doc.client.email);
  if (doc.client.adresse) pdf.text(doc.client.adresse);
  if (doc.client.ville || doc.client.pays) {
    pdf.text(`${doc.client.ville || ''} ${doc.client.pays || ''}`.trim());
  }
  pdf.moveDown(2);

  // Table header
  const tableTop = pdf.y;
  pdf.fontSize(10).font('Helvetica-Bold');
  pdf.text('Description', 50, tableTop);
  pdf.text('Qté', 280, tableTop);
  pdf.text('P.U.', 340, tableTop);
  pdf.text('Total', 450, tableTop);
  pdf.font('Helvetica');
  pdf.moveDown();
  pdf.moveTo(50, pdf.y).lineTo(545, pdf.y).stroke();
  pdf.moveDown(0.5);

  doc.items.forEach((item) => {
    const y = pdf.y;
    pdf.text(item.description, 50, y, { width: 220 });
    pdf.text(String(item.quantite), 280, y);
    pdf.text(Number(item.prix_unitaire).toFixed(2), 340, y);
    pdf.text(Number(item.total_ligne).toFixed(2), 450, y);
    pdf.moveDown();
  });

  pdf.moveDown();
  pdf.moveTo(50, pdf.y).lineTo(545, pdf.y).stroke();
  pdf.moveDown(0.5);

  pdf.text(`Sous-total : ${Number(doc.sousTotal).toFixed(2)} MAD`, { align: 'right' });
  pdf.text(`TVA (${doc.tauxTva}%) : ${Number(doc.tva).toFixed(2)} MAD`, { align: 'right' });
  pdf.fontSize(12).font('Helvetica-Bold').text(`Total TTC : ${Number(doc.total).toFixed(2)} MAD`, {
    align: 'right',
  });

  pdf.end();
}

module.exports = { streamDocumentPdf };
