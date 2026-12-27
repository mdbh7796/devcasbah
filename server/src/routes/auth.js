const { Router } = require('express');
const { body } = require('express-validator');
const { handleValidation } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimit');
const authController = require('../controllers/authController');

const router = Router();

router.post(
  '/signup',
  authLimiter,
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 24 }).withMessage('Username must be 3–24 characters.')
      .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers and underscores.'),
    body('email')
      .trim()
      .isEmail().withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('password')
      .isString()
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
      .custom((value) => Buffer.byteLength(String(value), 'utf8') <= 72)
      .withMessage('Password must be 72 bytes or fewer.'),
    body('bio').optional().isString().isLength({ max: 320 }).withMessage('Bio must be 320 characters or fewer.'),
  ],
  handleValidation,
  authController.signup
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  authController.login
);

router.post('/logout', authController.logout);
router.get('/me', authController.me);

module.exports = router;
