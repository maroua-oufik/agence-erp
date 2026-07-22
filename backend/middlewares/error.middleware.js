const ApiError = require('../utils/ApiError');

function notFoundMiddleware(req, res, next) {
  next(new ApiError(404, `Route non trouvée : ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorMiddleware(err, req, res, next) {
  let { statusCode, message } = err;

  if (!(err instanceof ApiError)) {
    statusCode = 500;
    message = 'Erreur interne du serveur';
    console.error(err);
  }

  res.status(statusCode || 500).json({
    success: false,
    message: message || 'Erreur interne du serveur',
    details: err.details || undefined,
  });
}

module.exports = { notFoundMiddleware, errorMiddleware };
