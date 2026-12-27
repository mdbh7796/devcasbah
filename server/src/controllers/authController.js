const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const httpError = require('../lib/httpError');
const { privateUser } = require('../utils/serialize');
const { signToken, setAuthCookie, clearAuthCookie } = require('../middleware/auth');

const BCRYPT_ROUNDS = 10;

async function signup(req, res, next) {
  try {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username: { equals: username, mode: 'insensitive' } }] },
    });
    if (existing) {
      if (existing.email === email) throw httpError(409, 'An account with this email already exists.');
      throw httpError(409, 'That username is already taken.');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        bio: req.body.bio ? String(req.body.bio).trim() : null,
      },
    });

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ user: privateUser(user), token });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw httpError(401, 'Invalid email or password.');

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) throw httpError(401, 'Invalid email or password.');

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ user: privateUser(user), token });
  } catch (err) {
    return next(err);
  }
}

async function logout(_req, res) {
  clearAuthCookie(res);
  return res.json({ message: 'Logged out.' });
}

async function me(req, res) {
  // Always 200 OK so guests don't trigger a console 401 on the first page load.
  return res.json({ user: req.user ? privateUser(req.user) : null });
}

module.exports = { signup, login, logout, me };
