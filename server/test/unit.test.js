const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-tests-123456';

const { resolveJwtSecret, DEV_SECRET } = require('../src/config');
const { normalizeTags } = require('../src/controllers/postController');
const { publicUser, privateUser, PRIVATE_USER_FIELDS } = require('../src/utils/serialize');
const { COOKIE_NAME, signToken, setAuthCookie, clearAuthCookie } = require('../src/middleware/auth');

test('resolveJwtSecret fails fast on insecure production secrets', () => {
  assert.throws(() => resolveJwtSecret({ NODE_ENV: 'production' }), /JWT_SECRET/);
  assert.throws(
    () => resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: 'change-me-in-production-please' }),
    /JWT_SECRET/
  );
  assert.throws(
    () =>
      resolveJwtSecret({
        NODE_ENV: 'production',
        JWT_SECRET: 'replace-with-a-long-random-secret-at-least-32-chars',
      }),
    /JWT_SECRET/
  );
  assert.throws(
    () => resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: 'too-short' }),
    /at least 32/
  );
  const strong = 'a'.repeat(40);
  assert.equal(resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: strong }), strong);
});

test('resolveJwtSecret keeps a dev fallback outside production', () => {
  assert.equal(resolveJwtSecret({ NODE_ENV: 'development' }), DEV_SECRET);
  assert.equal(resolveJwtSecret({ NODE_ENV: 'development', JWT_SECRET: 'custom' }), 'custom');
});

test('normalizeTags lowercases, deduplicates, strips hashes and caps at 6', () => {
  assert.deepEqual(normalizeTags(' React, #react, node, , JS '), ['react', 'node', 'js']);
  assert.deepEqual(normalizeTags(['a', 'b', 'c', 'd', 'e', 'f', 'g']), ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.deepEqual(normalizeTags(['x'.repeat(25), 'ok']), ['ok']);
});

test('serializers never expose passwordHash and only privateUser includes email', () => {
  const row = {
    id: 'u1',
    username: 'salma',
    email: 'salma@example.com',
    passwordHash: 'hash',
    avatarUrl: null,
    bio: null,
    githubUrl: null,
    linkedinUrl: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
  };

  assert.equal(PRIVATE_USER_FIELDS.passwordHash, undefined);
  assert.equal(publicUser(row).email, undefined);
  assert.equal(publicUser(row).passwordHash, undefined);
  assert.equal(privateUser(row).email, 'salma@example.com');
  assert.equal(privateUser(row).passwordHash, undefined);
});

test('auth cookie lifetime tracks the JWT expiry and clear uses the same options', () => {
  const token = signToken({ id: 'u1', username: 'salma' });
  const decoded = jwt.decode(token);

  let cookieArgs;
  setAuthCookie({ cookie: (...args) => { cookieArgs = args; } }, token);

  assert.equal(cookieArgs[0], COOKIE_NAME);
  const options = cookieArgs[2];
  assert.equal(options.httpOnly, true);
  assert.equal(options.sameSite, 'lax');
  assert.equal(options.path, '/');
  assert.ok(options.maxAge > 0);
  assert.ok(Math.abs(options.maxAge - (decoded.exp * 1000 - Date.now())) < 5000);

  let clearArgs;
  clearAuthCookie({ clearCookie: (...args) => { clearArgs = args; } });
  assert.equal(clearArgs[0], COOKIE_NAME);
  assert.equal(clearArgs[1].httpOnly, options.httpOnly);
  assert.equal(clearArgs[1].sameSite, options.sameSite);
  assert.equal(clearArgs[1].secure, options.secure);
  assert.equal(clearArgs[1].path, options.path);
  assert.equal(clearArgs[1].maxAge, undefined);
});
