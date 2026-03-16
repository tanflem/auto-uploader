#!/usr/bin/env bash
set -e

echo "==> Installing dependencies..."
npm install

echo "==> Generating Prisma client..."
npx prisma generate

echo "==> Running database migrations..."
npx prisma migrate dev --name init 2>/dev/null || npx prisma migrate deploy

if [ ! -f .env.local ]; then
  echo "==> Creating .env.local from template..."
  cp .env.local.example .env.local
  echo ""
  echo "============================================="
  echo "  .env.local has been created from template."
  echo "  Fill in your Google OAuth credentials and"
  echo "  generate keys before starting the app:"
  echo ""
  echo "  GOOGLE_CLIENT_ID"
  echo "  GOOGLE_CLIENT_SECRET"
  echo "  AUTH_SECRET       (run: npx auth secret)"
  echo "  ENCRYPTION_KEY    (run: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\")"
  echo "============================================="
  echo ""
fi

echo "==> Dev container setup complete!"
