const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

router.use(authMiddleware, requireRole('admin'));

router.get('/', userController.getAll);
router.get('/:id', userController.getOne);

router.post(
  '/',
  [
    body('nom').notEmpty(),
    body('prenom').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('role').isIn(['admin', 'employe']),
  ],
  validate,
  userController.create
);

router.put('/:id', userController.update);
router.put('/:id/reset-password', [body('password').isLength({ min: 6 })], validate, userController.resetPassword);
router.delete('/:id', userController.remove);

module.exports = router;
