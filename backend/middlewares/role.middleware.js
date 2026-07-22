const ApiError = require('../utils/ApiError');

// Usage: requireRole('admin') ou requireRole('admin', 'employe')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentification requise'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Accès refusé : privilèges insuffisants'));
    }
    next();
  };
}

module.exports = requireRole;
