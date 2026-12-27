const prisma = require('../lib/prisma');
const httpError = require('../lib/httpError');
const { PUBLIC_USER_FIELDS, publicUser } = require('../utils/serialize');
const { formatComment } = require('./postController');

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

    const existing = await prisma.like.findUnique({
      where: { userId_commentId: { userId: req.user.id, commentId: comment.id } },
    });

    let liked;
    if (existing) {
      try {
        await prisma.like.delete({ where: { id: existing.id } });
      } catch (err) {
        // Already removed by a concurrent request — treat as unliked.
        if (err.code !== 'P2025') throw err;
      }
      liked = false;
    } else {
      try {
        await prisma.like.create({ data: { userId: req.user.id, commentId: comment.id } });
      } catch (err) {
        // A concurrent request already created this like — treat as liked.
        if (err.code !== 'P2002') throw err;
      }
      liked = true;
    }

    const likeCount = await prisma.like.count({ where: { commentId: comment.id } });
    return res.json({ liked, likeCount });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listComments, createComment, deleteComment, toggleCommentLike };
