#!/bin/sh
set -e

echo "========================================="
echo "  Discord Server Assistant"
echo "========================================="

# Default data directory
DATA_DIR="${DATA_DIR:-/app/data}"
mkdir -p "$DATA_DIR"

echo "Starting Next.js server on port ${PORT:-3000}..."
echo "Database: ${DATABASE_URL:-file:./data/discord-assistant.db}"
echo ""

# Start the Next.js standalone server
exec node server.js
