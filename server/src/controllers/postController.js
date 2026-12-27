const prisma = require('../lib/prisma');
const httpError = require('../lib/httpError');
const { PUBLIC_USER_FIELDS, publicUser } = require('../utils/serialize');

function normalizeTags(rawTags) {
  let list = [];
  if (Array.isArray(rawTags)) list = rawTags;
  else if (typeof rawTags === 'string') list = rawTags.split(',');

  return [...new Set(
    list
      .map((tag) => String(tag).trim().toLowerCase().replace(/^#/, ''))
      .filter((tag) => tag.length > 0 && tag.length <= 24)
  )].slice(0, 6);
}

function buildPostInclude(userId) {
  const include = {
    author: { select: PUBLIC_USER_FIELDS },
    category: true,
    tags: { include: { tag: true } },
    _count: { select: { likes: true, comments: true } },
  };
  if (userId) {
    include.likes = { where: { userId }, select: { id: true } };
  }
  return include;
}

function formatPost(post, userId) {
  return {
    id: post.id,
    title: post.title,
    body: post.body,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: publicUser(post.author),
    category: post.category,
    tags: (post.tags || []).map((postTag) => postTag.tag.name),
    likeCount: post._count?.likes ?? 0,
    commentCount: post._count?.comments ?? 0,
    likedByMe: userId ? Boolean(post.likes && post.likes.length > 0) : false,
  };
}

function formatComment(comment, userId) {
  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt,
    author: publicUser(comment.author),
    likeCount: comment._count?.likes ?? 0,
    likedByMe: userId ? Boolean(comment.likes && comment.likes.length > 0) : false,
  };
}

async function listPosts(req, res, next) {
  try {
    const { category, search, tag, sort = 'newest' } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));

    const where = {};
    if (category) where.category = { slug: String(category).toLowerCase() };
    if (tag) where.tags = { some: { tag: { name: String(tag).toLowerCase() } } };
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { body: { contains: q, mode: 'insensitive' } },
        { author: { username: { contains: q, mode: 'insensitive' } } },
        { tags: { some: { tag: { name: { contains: q, mode: 'insensitive' } } } } },
      ];
    }

    let orderBy;
    if (sort === 'top') orderBy = [{ likes: { _count: 'desc' } }, { createdAt: 'desc' }];
    else if (sort === 'discussed') orderBy = [{ comments: { _count: 'desc' } }, { createdAt: 'desc' }];
    else orderBy = [{ createdAt: 'desc' }];

    const [total, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: buildPostInclude(req.user?.id),
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return res.json({
      posts: posts.map((post) => formatPost(post, req.user?.id)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getPost(req, res, next) {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      include: {
        ...buildPostInclude(req.user?.id),
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: PUBLIC_USER_FIELDS },
            _count: { select: { likes: true } },
            ...(req.user?.id
              ? { likes: { where: { userId: req.user.id }, select: { id: true } } }
              : {}),
          },
        },
      },
    });
    if (!post) throw httpError(404, 'Post not found.');

    return res.json({
      post: {
        ...formatPost(post, req.user?.id),
        comments: post.comments.map((comment) => formatComment(comment, req.user?.id)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createPost(req, res, next) {
  try {
    const { title, body, categoryId } = req.body;
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) throw httpError(400, 'Please choose a valid category.');

    const tags = normalizeTags(req.body.tags);
    const post = await prisma.post.create({
      data: {
        title: String(title).trim(),
        body: String(body).trim(),
        authorId: req.user.id,
        categoryId: category.id,
        tags: {
          create: tags.map((name) => ({
            tag: { connectOrCreate: { where: { name }, create: { name } } },
          })),
        },
      },
      include: buildPostInclude(req.user.id),
    });

    return res.status(201).json({ post: formatPost(post, req.user.id) });
  } catch (err) {
    return next(err);
  }
}

async function updatePost(req, res, next) {
  try {
    const existing = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!existing) throw httpError(404, 'Post not found.');
    if (existing.authorId !== req.user.id) {
      throw httpError(403, 'You can only edit your own posts.');
    }

    const data = {};
    if (req.body.title !== undefined) data.title = String(req.body.title).trim();
    if (req.body.body !== undefined) data.body = String(req.body.body).trim();

    if (req.body.categoryId !== undefined) {
      const category = await prisma.category.findUnique({ where: { id: req.body.categoryId } });
      if (!category) throw httpError(400, 'Please choose a valid category.');
      data.categoryId = category.id;
    }

    if (req.body.tags !== undefined) {
      const tags = normalizeTags(req.body.tags);
      data.tags = {
        deleteMany: {},
        create: tags.map((name) => ({
          tag: { connectOrCreate: { where: { name }, create: { name } } },
        })),
      };
    }

    const post = await prisma.post.update({
      where: { id: existing.id },
      data,
      include: buildPostInclude(req.user.id),
    });

    return res.json({ post: formatPost(post, req.user.id) });
  } catch (err) {
    return next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) throw httpError(404, 'Post not found.');
    if (post.authorId !== req.user.id) {
      throw httpError(403, 'You can only delete your own posts.');
    }

    await prisma.post.delete({ where: { id: post.id } });
    return res.json({ message: 'Post deleted.', id: post.id });
  } catch (err) {
    return next(err);
  }
}

async function togglePostLike(req, res, next) {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) throw httpError(404, 'Post not found.');

    const existing = await prisma.like.findUnique({
      where: { userId_postId: { userId: req.user.id, postId: post.id } },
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
        await prisma.like.create({ data: { userId: req.user.id, postId: post.id } });
      } catch (err) {
        // A concurrent request already created this like — treat as liked.
        if (err.code !== 'P2002') throw err;
      }
      liked = true;
    }

    const likeCount = await prisma.like.count({ where: { postId: post.id } });
    return res.json({ liked, likeCount });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  togglePostLike,
  formatPost,
  formatComment,
  buildPostInclude,
  normalizeTags,
};
