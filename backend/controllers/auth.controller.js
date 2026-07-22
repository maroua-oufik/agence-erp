const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const { signToken } = require('../utils/jwt');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findByEmail(email);
  if (!user || !user.actif) {
    throw new ApiError(401, 'Identifiants incorrects');
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new ApiError(401, 'Identifiants incorrects');
  }

  const token = signToken({ id: user.id, role: user.role, email: user.email });

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  // Stateless JWT : la déconnexion est gérée côté client (suppression du token).
  res.json({ success: true, message: 'Déconnexion réussie' });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user.id);
  if (!user) throw new ApiError(404, 'Utilisateur introuvable');
  res.json({ success: true, data: user });
});

module.exports = { login, logout, me };
