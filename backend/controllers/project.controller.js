const ProjectModel = require('../models/project.model');
const NotificationModel = require('../models/notification.model');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const getAll = asyncHandler(async (req, res) => {
  const { search, statut, client_id, page, limit } = req.query;
  const result = await ProjectModel.findAll({ search, statut, client_id, page, limit });
  res.json({ success: true, data: result.data, total: result.total });
});

const getOne = asyncHandler(async (req, res) => {
  const project = await ProjectModel.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Projet introuvable');
  res.json({ success: true, data: project });
});

const create = asyncHandler(async (req, res) => {
  const project = await ProjectModel.create(req.body, req.user.id);

  await NotificationModel.create({
    user_id: null,
    type: 'nouveau_projet',
    titre: 'Nouveau projet créé',
    message: `Le projet "${project.nom}" a été créé pour ${project.client_nom}.`,
    entite_type: 'project',
    entite_id: project.id,
  });

  res.status(201).json({ success: true, data: project });
});

const update = asyncHandler(async (req, res) => {
  const existing = await ProjectModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Projet introuvable');
  const project = await ProjectModel.update(req.params.id, req.body);
  res.json({ success: true, data: project });
});

const remove = asyncHandler(async (req, res) => {
  const existing = await ProjectModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Projet introuvable');
  await ProjectModel.remove(req.params.id);
  res.json({ success: true, message: 'Projet supprimé' });
});

module.exports = { getAll, getOne, create, update, remove };
