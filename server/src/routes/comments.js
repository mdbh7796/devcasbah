const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const commentController = require('../controllers/commentController');

const router = Router();

router.post('/:id/like', requireAuth, commentController.toggleCommentLike);
router.delete('/:id', requireAuth, commentController.deleteComment);

module.exports = router;
