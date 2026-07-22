const express = require('express');
const { body } = require('express-validator');
const quoteController = require('../controllers/quote.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', quoteController.getAll);
router.get('/:id', quoteController.getOne);
router.get('/:id/pdf', quoteController.downloadPdf);

router.post(
  '/',
  [body('client_id').isInt(), body('date_creation').notEmpty(), body('items').isArray({ min: 1 })],
  validate,
  quoteController.create
);

router.put(
  '/:id',
  [body('client_id').isInt(), body('date_creation').notEmpty(), body('items').isArray({ min: 1 })],
  validate,
  quoteController.update
);

router.patch(
  '/:id/statut',
  [body('statut').isIn(['brouillon', 'envoye', 'accepte', 'refuse'])],
  validate,
  quoteController.updateStatut
);

router.delete('/:id', quoteController.remove);

module.exports = router;
