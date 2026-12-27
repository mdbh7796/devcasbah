const prisma = require('../lib/prisma');
const httpError = require('../lib/httpError');
const { PUBLIC_USER_FIELDS, publicUser } = require('../utils/serialize');
const { formatComment } = require('./postController');
const { toggleLike } = require('../lib/likeToggle');

async function listComments(req, res, next) {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) throw httpError(404, 'Post not found.');

    const comments = await prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: PUBLIC_USER_FIELDS },
        _count: { select: { likes: true } },
        ...(req.user?.id
          ? { likes: { where: { userId: req.user.id }, select: { id: true } } }
          : {}),
      },
    });

    return res.json({ comments: comments.map((c) => formatComment(c, req.user?.id)) });
  } catch (err) {
    return next(err);
  }
}

async function createComment(req, res, next) {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) throw httpError(404, 'Post not found.');

    const comment = await prisma.comment.create({
      data: {
        body: String(req.body.body).trim(),
        postId: post.id,
        authorId: req.user.id,
      },
      include: {
        author: { select: PUBLIC_USER_FIELDS },
        _count: { select: { likes: true } },
      },
    });

    return res.status(201).json({
      comment: { ...formatComment(comment, req.user.id), author: publicUser(comment.author) },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteComment(req, res, next) {
  try {
    const comment = await prisma.comment.findUnique({ where: { id: req.params.id } });
    if (!comment) throw httpError(404, 'Comment not found.');
    if (comment.authorId !== req.user.id) {
      throw httpError(403, 'You can only delete your own comments.');
    }

    await prisma.comment.delete({ where: { id: comment.id } });
    return res.json({ message: 'Comment deleted.', id: comment.id });
  } catch (err) {
    return next(err);
  }
}

async function toggleCommentLike(req, res, next) {
  try {
    const comment = await prisma.comment.findUnique({ where: { id: req.params.id } });
    if (!comment) throw httpError(404, 'Comment not found.');

    const result = await toggleLike({
      userId: req.user.id,
      target: 'comment',
      targetId: comment.id,
      countWhere: { commentId: comment.id },
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { listComments, createComment, deleteComment, toggleCommentLike };
