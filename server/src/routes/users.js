const { Router } = require('express');
const { body } = require('express-validator');
const { handleValidation } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = Router();

const optionalUrl = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: true, protocols: ['http', 'https'] })
    .withMessage(`${field} must be a valid URL starting with http:// or https://.`);

router.put(
  '/me',
  requireAuth,
  [
    body('username')
      .optional()
      .trim()
      .isLength({ min: 3, max: 24 }).withMessage('Username must be 3–24 characters.')
      .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers and underscores.'),
    body('bio').optional().isString().isLength({ max: 320 }).withMessage('Bio must be 320 characters or fewer.'),
    optionalUrl('avatarUrl'),
    optionalUrl('githubUrl'),
    optionalUrl('linkedinUrl'),
  ],
  handleValidation,
  userController.updateMe
);

router.get('/:id', userController.getUser);

module.exports = router;
