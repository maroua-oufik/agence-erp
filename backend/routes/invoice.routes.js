const express = require('express');
const { body } = require('express-validator');
const invoiceController = require('../controllers/invoice.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', invoiceController.getAll);
router.get('/:id', invoiceController.getOne);
router.get('/:id/pdf', invoiceController.downloadPdf);

router.post(
  '/',
  [body('client_id').isInt(), body('date_emission').notEmpty(), body('items').isArray({ min: 1 })],
  validate,
  invoiceController.create
);

router.post('/from-quote/:quoteId', invoiceController.createFromQuote);

router.put(
  '/:id',
  [body('client_id').isInt(), body('date_emission').notEmpty(), body('items').isArray({ min: 1 })],
  validate,
  invoiceController.update
);

router.patch(
  '/:id/statut',
  [body('statut').isIn(['en_attente', 'emise', 'en_retard', 'annulee'])],
  validate,
  invoiceController.updateStatut
);

router.delete('/:id', invoiceController.remove);

module.exports = router;
