const prisma = require('./prisma');

/**
 * Toggle a like on a post or comment for a user and return the fresh count.
 * Safe against concurrent double-clicks: unique/not-found races are treated
 * as the intended final state.
 */
async function toggleLike({ userId, target, targetId, countWhere }) {
  const isPost = target === 'post';
  const targetField = isPost ? 'postId' : 'commentId';
  const uniqueWhere = isPost
    ? { userId_postId: { userId, postId: targetId } }
    : { userId_commentId: { userId, commentId: targetId } };

  const existing = await prisma.like.findUnique({ where: uniqueWhere });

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
      await prisma.like.create({ data: { userId, [targetField]: targetId } });
    } catch (err) {
      // A concurrent request already created this like — treat as liked.
      if (err.code !== 'P2002') throw err;
    }
    liked = true;
  }

  const likeCount = await prisma.like.count({ where: countWhere });
  return { liked, likeCount };
}

module.exports = { toggleLike };
