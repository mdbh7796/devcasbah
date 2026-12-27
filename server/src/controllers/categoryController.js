const prisma = require('../lib/prisma');

async function listCategories(_req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { posts: true } } },
    });

    return res.json({
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        postCount: category._count.posts,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listCategories };
