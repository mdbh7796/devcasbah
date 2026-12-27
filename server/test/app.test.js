const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-tests-123456';
delete process.env.CORS_ORIGIN;

const app = require('../src/app');

test('health check responds and sets baseline security headers', async () => {
  const res = await request(app).get('/api/health').expect(200);

  assert.equal(res.body.status, 'ok');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.ok(res.headers['x-frame-options']);
  assert.ok(res.headers['content-security-policy']);
  assert.equal(res.headers['x-powered-by'], undefined);
});

test('does not emit CORS headers when CORS_ORIGIN is unset', async () => {
  const res = await request(app)
    .get('/api/health')
    .set('Origin', 'https://evil.example')
    .expect(200);

  assert.equal(res.headers['access-control-allow-origin'], undefined);
});

test('unauthenticated mutations are rejected', async () => {
  await request(app).delete('/api/posts/some-id').expect(401);
});

test('unknown routes return a JSON 404', async () => {
  const res = await request(app).get('/api/does-not-exist').expect(404);
  assert.match(res.body.message, /not found/i);
});
