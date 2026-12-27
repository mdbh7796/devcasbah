const prisma = require('../lib/prisma');
const httpError = require('../lib/httpError');
const { PUBLIC_USER_FIELDS, publicUser, privateUser } = require('../utils/serialize');
const { formatPost, buildPostInclude } = require('./postController');

async function getUser(req, res, next) {
  try {
    const userId = req.params.id;
    const viewerId = req.user?.id;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));

    const [user, likesReceived] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          ...PUBLIC_USER_FIELDS,
          _count: { select: { posts: true, comments: true } },
        },
      }),
      prisma.like.count({
        where: {
          OR: [
            { post: { is: { authorId: userId } } },
            { comment: { is: { authorId: userId } } },
          ],
        },
      }),
    ]);

    if (!user) throw httpError(404, 'User not found.');

    const { _count, ...rest } = user;
    const total = _count.posts;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const posts = await prisma.post.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: buildPostInclude(viewerId),
    });

    return res.json({
      user: {
        ...publicUser(rest),
        stats: {
          posts: total,
          comments: _count.comments,
          likesReceived,
        },
        posts: posts.map((post) => formatPost(post, viewerId)),
      },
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

async function updateMe(req, res, next) {
  try {
    const data = {};

    if (req.body.username !== undefined) {
      const username = String(req.body.username).trim();
      const taken = await prisma.user.findFirst({
        where: {
          username: { equals: username, mode: 'insensitive' },
          NOT: { id: req.user.id },
        },
      });
      if (taken) throw httpError(409, 'That username is already taken.');
      data.username = username;
    }

    if (req.body.bio !== undefined) {
      const bio = String(req.body.bio ?? '').trim();
      data.bio = bio ? bio.slice(0, 320) : null;
    }

    for (const field of ['avatarUrl', 'githubUrl', 'linkedinUrl']) {
      if (req.body[field] !== undefined) {
        const value = String(req.body[field] ?? '').trim();
        data[field] = value || null;
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data,
    });

    return res.json({ user: privateUser(updated) });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getUser, updateMe };
