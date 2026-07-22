const QuoteModel = require('../models/quote.model');
const ClientModel = require('../models/client.model');
const { pool } = require('../config/db');
const { generateNumero } = require('../utils/numbering');
const { streamDocumentPdf } = require('../utils/pdfGenerator');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const getAll = asyncHandler(async (req, res) => {
  const { search, statut, client_id, page, limit } = req.query;
  const result = await QuoteModel.findAll({ search, statut, client_id, page, limit });
  res.json({ success: true, data: result.data, total: result.total });
});

const getOne = asyncHandler(async (req, res) => {
  const quote = await QuoteModel.findById(req.params.id);
  if (!quote) throw new ApiError(404, 'Devis introuvable');
  res.json({ success: true, data: quote });
});

const create = asyncHandler(async (req, res) => {
  if (!req.body.items || req.body.items.length === 0) {
    throw new ApiError(422, 'Le devis doit contenir au moins une ligne');
  }
  const numero = await generateNumero(pool, 'quotes', 'DEV');
  const quote = await QuoteModel.create(req.body, numero, req.user.id);
  res.status(201).json({ success: true, data: quote });
});

const update = asyncHandler(async (req, res) => {
  const existing = await QuoteModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Devis introuvable');
  if (!req.body.items || req.body.items.length === 0) {
    throw new ApiError(422, 'Le devis doit contenir au moins une ligne');
  }
  const quote = await QuoteModel.update(req.params.id, req.body);
  res.json({ success: true, data: quote });
});

const updateStatut = asyncHandler(async (req, res) => {
  const existing = await QuoteModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Devis introuvable');
  const quote = await QuoteModel.updateStatut(req.params.id, req.body.statut);
  res.json({ success: true, data: quote });
});

const remove = asyncHandler(async (req, res) => {
  const existing = await QuoteModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Devis introuvable');
  await QuoteModel.remove(req.params.id);
  res.json({ success: true, message: 'Devis supprimé' });
});

const downloadPdf = asyncHandler(async (req, res) => {
  const quote = await QuoteModel.findById(req.params.id);
  if (!quote) throw new ApiError(404, 'Devis introuvable');

  streamDocumentPdf(res, 'devis', {
    numero: quote.numero,
    date: quote.date_creation,
    dateEcheanceOuExpiration: quote.date_expiration,
    statut: quote.statut,
    client: {
      entreprise: quote.entreprise,
      contact_principal: quote.contact_principal,
      email: quote.client_email,
      adresse: quote.adresse,
      ville: quote.ville,
      pays: quote.pays,
    },
    items: quote.items,
    sousTotal: quote.sous_total,
    tva: quote.montant_tva,
    tauxTva: quote.taux_tva,
    total: quote.total_ttc,
  });
});

module.exports = { getAll, getOne, create, update, updateStatut, remove, downloadPdf };
