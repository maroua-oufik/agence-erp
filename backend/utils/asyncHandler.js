// Enveloppe les contrôleurs async pour transmettre automatiquement
// les erreurs au middleware de gestion centralisée des erreurs.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
