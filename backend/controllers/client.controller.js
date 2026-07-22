const ClientModel = require('../models/client.model');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const getAll = asyncHandler(async (req, res) => {
  const { search, page, limit } = req.query;
  const result = await ClientModel.findAll({ search, page, limit });
  res.json({ success: true, data: result.data, total: result.total });
});

const getOne = asyncHandler(async (req, res) => {
  const client = await ClientModel.findById(req.params.id);
  if (!client) throw new ApiError(404, 'Client introuvable');
  res.json({ success: true, data: client });
});

const create = asyncHandler(async (req, res) => {
  const client = await ClientModel.create(req.body, req.user.id);
  res.status(201).json({ success: true, data: client });
});

const update = asyncHandler(async (req, res) => {
  const existing = await ClientModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Client introuvable');
  const client = await ClientModel.update(req.params.id, req.body);
  res.json({ success: true, data: client });
});

const remove = asyncHandler(async (req, res) => {
  const existing = await ClientModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Client introuvable');
  await ClientModel.remove(req.params.id);
  res.json({ success: true, message: 'Client supprimé' });
});

module.exports = { getAll, getOne, create, update, remove };
