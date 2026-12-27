#!/usr/bin/env bash
set -e

echo "======================================"
echo " AUREVIA COMPLETE DEVELOPMENT SETUP"
echo "======================================"

# 1. Locate the repository
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

echo "Repository: $ROOT"

# 2. Install system utilities
sudo -A apt-get update

sudo -A apt-get install -y \
  curl wget git git-lfs \
  jq unzip zip \
  build-essential \
  python3 python3-pip \
  postgresql-client \
  ca-certificates \
  ripgrep \
  fd-find \
  tree

git lfs install

# 3. Verify Node.js and npm
node --version
npm --version

# 4. Locate Aurevia package.json if nested
if [ ! -f package.json ]; then
  PKG="$(find . -maxdepth 6 -name package.json \
    -not -path '*/node_modules/*' \
    -not -path '*/.next/*' | head -n 1)"

  if [ -z "$PKG" ]; then
    echo "ERROR: No package.json found"
    exit 1
  fi

  cd "$(dirname "$PKG")"
fi

echo "Application directory: $(pwd)"

# 5. Install project dependencies
if [ -f package-lock.json ]; then
  npm ci
elif [ -f pnpm-lock.yaml ]; then
  corepack enable
  pnpm install --frozen-lockfile
elif [ -f yarn.lock ]; then
  corepack enable
  yarn install --immutable
else
  echo "No dependency lockfile found."
  exit 1
fi

# 6. Install Prisma tooling through project dependencies
if [ -d prisma ] || [ -f prisma/schema.prisma ]; then
  npx prisma --version
  npx prisma generate
fi

# 7. Install Playwright browser
if npm ls @playwright/test --depth=0 >/dev/null 2>&1; then
  npm run browsers:install
elif npm ls playwright --depth=0 >/dev/null 2>&1; then
  npm run browsers:install
fi

# 8. Verify GitHub CLI if available
if command -v gh >/dev/null 2>&1; then
  gh --version
else
  echo "GitHub CLI not detected; Codespaces Git integration remains available."
fi

# 9. Verify Docker if available
if command -v docker >/dev/null 2>&1; then
  docker --version
else
  echo "Docker CLI not detected. Check Codespaces Docker availability."
fi

# 10. Final environment report
echo "======================================"
echo " INSTALLATION CHECK"
echo "======================================"

node --version
npm --version
git --version
python3 --version
psql --version
npx prisma --version 2>/dev/null || true

echo "======================================"
echo " AUREVIA TOOLKIT SETUP FINISHED"
echo "======================================"
