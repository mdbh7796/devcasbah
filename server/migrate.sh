#!/bin/sh
set -e

echo "→ Applying database migrations..."
./node_modules/.bin/prisma migrate deploy

echo "→ Seeding database (idempotent)..."
node prisma/seed.js

echo "→ Migrations and seed complete."
