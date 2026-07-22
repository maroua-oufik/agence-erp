const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const getAll = asyncHandler(async (req, res) => {
  const users = await UserModel.findAll();
  res.json({ success: true, data: users });
});

const getOne = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.params.id);
  if (!user) throw new ApiError(404, 'Utilisateur introuvable');
  res.json({ success: true, data: user });
});

const create = asyncHandler(async (req, res) => {
  const { nom, prenom, email, password, role } = req.body;

  const existing = await UserModel.findByEmail(email);
  if (existing) throw new ApiError(409, 'Un utilisateur avec cet email existe déjà');

  const hashed = await bcrypt.hash(password, 10);
  const user = await UserModel.create({ nom, prenom, email, password: hashed, role });
  res.status(201).json({ success: true, data: user });
});

const update = asyncHandler(async (req, res) => {
  const { nom, prenom, email, role, actif } = req.body;
  const user = await UserModel.update(req.params.id, { nom, prenom, email, role, actif });
  res.json({ success: true, data: user });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  await UserModel.updatePassword(req.params.id, hashed);
  res.json({ success: true, message: 'Mot de passe réinitialisé' });
});

const remove = asyncHandler(async (req, res) => {
  await UserModel.remove(req.params.id);
  res.json({ success: true, message: 'Utilisateur supprimé' });
});

module.exports = { getAll, getOne, create, update, resetPassword, remove };
