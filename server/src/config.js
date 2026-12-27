const DEV_SECRET = 'devcasbah-dev-secret-change-me';
const INSECURE_SECRETS = new Set([
  DEV_SECRET,
  'change-me-in-production-please',
  'change-me-to-a-long-random-string',
  'replace-with-a-long-random-secret-at-least-32-chars',
  '',
]);

function resolveJwtSecret(env = process.env) {
  const secret = env.JWT_SECRET || '';
  if (env.NODE_ENV !== 'production') return secret || DEV_SECRET;

  if (INSECURE_SECRETS.has(secret)) {
    throw new Error(
      'JWT_SECRET must be set to a strong, unique value in production (missing or placeholder value detected).'
    );
  }
  if (secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long in production.');
  }
  return secret;
}

module.exports = { DEV_SECRET, INSECURE_SECRETS, resolveJwtSecret };
