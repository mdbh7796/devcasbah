const prisma = require('../lib/prisma');

async function popularTags(req, res, next) {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));

    const tags = await prisma.tag.findMany({
      where: { posts: { some: {} } },
      orderBy: [{ posts: { _count: 'desc' } }, { name: 'asc' }],
      take: limit,
      select: { name: true, _count: { select: { posts: true } } },
    });

    return res.json({
      tags: tags.map((tag) => ({ name: tag.name, count: tag._count.posts })),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { popularTags };
