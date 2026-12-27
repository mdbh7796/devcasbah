const { Router } = require('express');
const { body } = require('express-validator');
const { handleValidation } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const postController = require('../controllers/postController');
const commentController = require('../controllers/commentController');

const router = Router();

const postValidators = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 140 }).withMessage('Title must be 5–140 characters.'),
  body('body')
    .trim()
    .isLength({ min: 10, max: 20000 }).withMessage('Body must be at least 10 characters.'),
  body('categoryId').trim().notEmpty().withMessage('Please choose a category.'),
  body('tags').optional(),
];

router.get('/', postController.listPosts);
router.get('/:id', postController.getPost);
router.post('/', requireAuth, postValidators, handleValidation, postController.createPost);
router.put(
  '/:id',
  requireAuth,
  [
    body('title').optional().trim().isLength({ min: 5, max: 140 }).withMessage('Title must be 5–140 characters.'),
    body('body').optional().trim().isLength({ min: 10, max: 20000 }).withMessage('Body must be at least 10 characters.'),
    body('categoryId').optional().trim().notEmpty().withMessage('Please choose a category.'),
    body('tags').optional(),
  ],
  handleValidation,
  postController.updatePost
);
router.delete('/:id', requireAuth, postController.deletePost);
router.post('/:id/like', requireAuth, postController.togglePostLike);

router.get('/:id/comments', commentController.listComments);
router.post(
  '/:id/comments',
  requireAuth,
  [
    body('body')
      .trim()
      .isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1–2000 characters.'),
  ],
  handleValidation,
  commentController.createComment
);

module.exports = router;
