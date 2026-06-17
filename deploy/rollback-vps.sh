#!/usr/bin/env bash
set -euo pipefail

APP_NAME="${APP_NAME:-restoyonet}"
DEPLOY_TARGET="${DEPLOY_TARGET:-/var/www/restoyonet}"
BACKUP_ROOT="${BACKUP_ROOT:-/var/www/restoyonet-backups}"
BACKUP_DIR="${1:-}"

run_as_root() {
  if [ "$(id -u)" -eq 0 ]; then
    "$@"
  elif sudo -n true 2>/dev/null; then
    sudo "$@"
  else
    "$@"
  fi
}

if [ -z "$BACKUP_DIR" ]; then
  BACKUP_DIR="$(find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -type d -name "${APP_NAME}-*" | sort -r | head -n 1)"
fi

if [ -z "$BACKUP_DIR" ] || [ ! -d "$BACKUP_DIR" ]; then
  echo "No rollback backup found. Pass a backup directory explicitly." >&2
  exit 1
fi

echo "==> Rolling back $DEPLOY_TARGET from $BACKUP_DIR"
run_as_root rsync -a --delete "${BACKUP_DIR}/" "${DEPLOY_TARGET}/"

if command -v nginx >/dev/null 2>&1; then
  echo "==> Testing and reloading Nginx when available"
  if run_as_root nginx -t; then
    if command -v systemctl >/dev/null 2>&1; then
      run_as_root systemctl reload nginx || true
    fi
  fi
fi

echo "==> Rollback complete"
