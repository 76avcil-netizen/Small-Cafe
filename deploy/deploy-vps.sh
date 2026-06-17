#!/usr/bin/env bash
set -euo pipefail

APP_NAME="${APP_NAME:-restoyonet}"
DEPLOY_TARGET="${DEPLOY_TARGET:-/var/www/restoyonet}"
BACKUP_ROOT="${BACKUP_ROOT:-/var/www/restoyonet-backups}"
KEEP_BACKUPS="${KEEP_BACKUPS:-5}"
BUILD_DIR="${BUILD_DIR:-dist}"
TIMESTAMP="$(date -u +%Y%m%d%H%M%S)"
BACKUP_DIR="${BACKUP_ROOT}/${APP_NAME}-${TIMESTAMP}"
GIT_SHA="$(git rev-parse --short HEAD 2>/dev/null || echo unknown)"

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required command: $1" >&2
    exit 1
  fi
}

run_as_root() {
  if [ "$(id -u)" -eq 0 ]; then
    "$@"
  elif sudo -n true 2>/dev/null; then
    sudo "$@"
  else
    "$@"
  fi
}

can_write_target() {
  [ -d "$DEPLOY_TARGET" ] && [ -w "$DEPLOY_TARGET" ] && [ -d "$BACKUP_ROOT" ] && [ -w "$BACKUP_ROOT" ]
}

require_command npm
require_command rsync

if command -v node >/dev/null 2>&1; then
  NODE_BIN="node"
elif command -v node.exe >/dev/null 2>&1; then
  NODE_BIN="node.exe"
else
  echo "Missing required command: node or node.exe" >&2
  exit 1
fi

PACKAGE_VERSION="$("$NODE_BIN" -p "require('./package.json').version")"

if [ "$(id -u)" -ne 0 ] && ! can_write_target && ! sudo -n true 2>/dev/null; then
  cat >&2 <<EOF
Deploy target is not writable and sudo requires a password.

Run one of these once in your terminal, then retry:
  sudo mkdir -p "$DEPLOY_TARGET" "$BACKUP_ROOT"
  sudo chown -R $(id -un):$(id -gn) "$DEPLOY_TARGET" "$BACKUP_ROOT"

Or run this deploy script from an interactive terminal where sudo can ask for your password.
EOF
  exit 1
fi

echo "==> Installing dependencies"
npm ci

echo "==> Running tests"
npm test

echo "==> Building production assets"
npm run build

echo "==> Writing version metadata"
"$NODE_BIN" -e "const fs=require('fs'); fs.writeFileSync('${BUILD_DIR}/version.json', JSON.stringify({ app:'${APP_NAME}', version:'${PACKAGE_VERSION}', buildId:'${GIT_SHA}-${TIMESTAMP}', builtAt:new Date().toISOString() }, null, 2) + '\n')"

echo "==> Preparing deploy target"
run_as_root mkdir -p "$DEPLOY_TARGET" "$BACKUP_ROOT"

if [ -n "$(find "$DEPLOY_TARGET" -mindepth 1 -maxdepth 1 2>/dev/null)" ]; then
  echo "==> Backing up current release to $BACKUP_DIR"
  run_as_root mkdir -p "$BACKUP_DIR"
  run_as_root rsync -a --delete "${DEPLOY_TARGET}/" "${BACKUP_DIR}/"
fi

echo "==> Publishing new release to $DEPLOY_TARGET"
run_as_root rsync -a --delete "${BUILD_DIR}/" "${DEPLOY_TARGET}/"

echo "==> Keeping last $KEEP_BACKUPS backups"
mapfile -t backups < <(find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -type d -name "${APP_NAME}-*" | sort -r)
if [ "${#backups[@]}" -gt "$KEEP_BACKUPS" ]; then
  for old_backup in "${backups[@]:$KEEP_BACKUPS}"; do
    run_as_root rm -rf "$old_backup"
  done
fi

if command -v nginx >/dev/null 2>&1; then
  echo "==> Testing and reloading Nginx when available"
  if run_as_root nginx -t; then
    if command -v systemctl >/dev/null 2>&1; then
      run_as_root systemctl reload nginx || true
    fi
  fi
fi

echo "==> Deployed ${APP_NAME} ${PACKAGE_VERSION} (${GIT_SHA})"
echo "Rollback backup, if needed: $BACKUP_DIR"
