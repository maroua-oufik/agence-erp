const { verifyToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentification requise'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, role, email }
    next();
  } catch (err) {
    return next(new ApiError(401, 'Token invalide ou expiré'));
  }
}

module.exports = authMiddleware;
