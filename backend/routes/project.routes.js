const express = require('express');
const { body } = require('express-validator');
const projectController = require('../controllers/project.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', projectController.getAll);
router.get('/:id', projectController.getOne);

router.post(
  '/',
  [body('nom').notEmpty(), body('client_id').isInt()],
  validate,
  projectController.create
);

router.put('/:id', [body('nom').notEmpty(), body('client_id').isInt()], validate, projectController.update);
router.delete('/:id', projectController.remove);

module.exports = router;
