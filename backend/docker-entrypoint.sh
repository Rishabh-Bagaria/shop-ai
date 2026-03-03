#!/bin/sh
set -e

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "[backend] Running migrations..."
  node scripts/migrate.js
fi

if [ "${RUN_SEED:-false}" = "true" ]; then
  echo "[backend] Running seed..."
  node scripts/seed.js
fi

echo "[backend] Starting API server..."
exec node src/server.js
