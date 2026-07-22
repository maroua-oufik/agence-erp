const InvoiceModel = require('../models/invoice.model');
const QuoteModel = require('../models/quote.model');
const { pool } = require('../config/db');
const { generateNumero } = require('../utils/numbering');
const { streamDocumentPdf } = require('../utils/pdfGenerator');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const getAll = asyncHandler(async (req, res) => {
  const { search, statut, client_id, page, limit } = req.query;
  const result = await InvoiceModel.findAll({ search, statut, client_id, page, limit });
  res.json({ success: true, data: result.data, total: result.total });
});

const getOne = asyncHandler(async (req, res) => {
  const invoice = await InvoiceModel.findById(req.params.id);
  if (!invoice) throw new ApiError(404, 'Facture introuvable');
  res.json({ success: true, data: invoice });
});

const create = asyncHandler(async (req, res) => {
  if (!req.body.items || req.body.items.length === 0) {
    throw new ApiError(422, 'La facture doit contenir au moins une ligne');
  }
  const numero = await generateNumero(pool, 'invoices', 'FAC');
  const invoice = await InvoiceModel.create(req.body, numero, req.user.id);
  res.status(201).json({ success: true, data: invoice });
});

// POST /api/invoices/from-quote/:quoteId - créer une facture depuis un devis accepté
const createFromQuote = asyncHandler(async (req, res) => {
  const quote = await QuoteModel.findById(req.params.quoteId);
  if (!quote) throw new ApiError(404, 'Devis introuvable');
  if (quote.statut !== 'accepte') {
    throw new ApiError(422, 'Seul un devis accepté peut être transformé en facture');
  }

  const numero = await generateNumero(pool, 'invoices', 'FAC');
  const invoice = await InvoiceModel.create(
    {
      client_id: quote.client_id,
      quote_id: quote.id,
      date_emission: new Date().toISOString().slice(0, 10),
      date_echeance: req.body.date_echeance || null,
      statut: 'en_attente',
      taux_tva: quote.taux_tva,
      items: quote.items.map((it) => ({
        description: it.description,
        quantite: it.quantite,
        prix_unitaire: it.prix_unitaire,
      })),
    },
    numero,
    req.user.id
  );

  res.status(201).json({ success: true, data: invoice });
});

const update = asyncHandler(async (req, res) => {
  const existing = await InvoiceModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Facture introuvable');
  if (!req.body.items || req.body.items.length === 0) {
    throw new ApiError(422, 'La facture doit contenir au moins une ligne');
  }
  const invoice = await InvoiceModel.update(req.params.id, req.body);
  res.json({ success: true, data: invoice });
});

const updateStatut = asyncHandler(async (req, res) => {
  const existing = await InvoiceModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Facture introuvable');
  const invoice = await InvoiceModel.updateStatut(req.params.id, req.body.statut);
  res.json({ success: true, data: invoice });
});

const remove = asyncHandler(async (req, res) => {
  const existing = await InvoiceModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Facture introuvable');
  await InvoiceModel.remove(req.params.id);
  res.json({ success: true, message: 'Facture supprimée' });
});

const downloadPdf = asyncHandler(async (req, res) => {
  const invoice = await InvoiceModel.findById(req.params.id);
  if (!invoice) throw new ApiError(404, 'Facture introuvable');

  streamDocumentPdf(res, 'facture', {
    numero: invoice.numero,
    date: invoice.date_emission,
    dateEcheanceOuExpiration: invoice.date_echeance,
    statut: invoice.statut,
    client: {
      entreprise: invoice.entreprise,
      contact_principal: invoice.contact_principal,
      email: invoice.client_email,
      adresse: invoice.adresse,
      ville: invoice.ville,
      pays: invoice.pays,
    },
    items: invoice.items,
    sousTotal: invoice.montant_ht,
    tva: invoice.montant_tva,
    tauxTva: invoice.taux_tva,
    total: invoice.montant_ttc,
  });
});

module.exports = { getAll, getOne, create, createFromQuote, update, updateStatut, remove, downloadPdf };
