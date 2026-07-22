const express = require('express');
const { body } = require('express-validator');
const clientController = require('../controllers/client.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', clientController.getAll);
router.get('/:id', clientController.getOne);

router.post(
  '/',
  [body('entreprise').notEmpty().withMessage("Le nom de l'entreprise est requis")],
  validate,
  clientController.create
);

router.put('/:id', [body('entreprise').notEmpty()], validate, clientController.update);
router.delete('/:id', clientController.remove);

module.exports = router;
