#!/usr/bin/env bash
set -euo pipefail

# YangDvu VIP - Ubuntu/Debian VPS 24/7 Direct MITM Installer (Huong 2)
# Usage:
#   chmod +x deploy/vps-setup.sh
#   sudo WORKER_URL="https://yangdvu-vip.nnguynn0909.workers.dev" ADMIN_PASSWORD="YOUR_ADMIN_PASSWORD" ./deploy/vps-setup.sh

WORKER_URL="${WORKER_URL:-https://yangdvu-vip.nnguynn0909.workers.dev}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-}"
MITM_PORT="${MITM_PORT:-443}"

if [[ -z "$ADMIN_PASSWORD" ]]; then
  echo "ERROR: Please set ADMIN_PASSWORD env var so Root CA + VPS IP auto-sync to your Worker."
  exit 1
fi

if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | sed 's/v//' | cut -d. -f1)" -lt 20 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

npm ci --omit=dev
npm install --no-save typescript @types/node @types/node-forge
npm run build

if command -v ufw >/dev/null 2>&1; then
  ufw allow "${MITM_PORT}/tcp" || true
fi

pm2 delete yangdvu-mitm >/dev/null 2>&1 || true
pm2 start dist/mitm/server.js --name yangdvu-mitm -- \
  --port "${MITM_PORT}" \
  --worker "${WORKER_URL}" \
  --sync \
  --password "${ADMIN_PASSWORD}"
pm2 save
pm2 startup || true

echo "======================================================="
echo "YangDvu Direct MITM is running 24/7 on port ${MITM_PORT}"
echo "Friends install profile: ${WORKER_URL}/dns/direct.mobileconfig"
echo "======================================================="
