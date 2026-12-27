const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { PRIVATE_USER_FIELDS } = require('../utils/serialize');
const { resolveJwtSecret } = require('../config');

const COOKIE_NAME = 'devcasbah_token';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const JWT_SECRET = resolveJwtSecret();

function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

async function attachUser(req, _res, next) {
  req.user = null;
  const token = extractToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: PRIVATE_USER_FIELDS,
    });
    if (user) req.user = user;
  } catch {
    // Invalid or expired token: continue as anonymous.
  }
  return next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'You need to be signed in to do that.' });
  }
  return next();
}

function signToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
  };
}

function setAuthCookie(res, token) {
  const decoded = jwt.decode(token);
  const maxAge = decoded?.exp ? Math.max(0, decoded.exp * 1000 - Date.now()) : undefined;
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    ...(maxAge !== undefined ? { maxAge } : {}),
  });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

module.exports = {
  COOKIE_NAME,
  attachUser,
  requireAuth,
  signToken,
  setAuthCookie,
  clearAuthCookie,
};
