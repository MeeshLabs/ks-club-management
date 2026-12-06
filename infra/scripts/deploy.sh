#!/usr/bin/env bash
# Runs ON the VM, started over SSH by .github/workflows/deploy-api.yml.   Usage: deploy.sh <git-sha>
# Plain and simple: fetch the commit, install, build, migrate, restart, check health, roll back if it fails.
# The braces make bash read the whole script before running, because `git checkout` can replace this file.
{
  set -euo pipefail
  cd /opt/ks-club
  NEW="${1:?git sha required}"
  PREV="$(git rev-parse HEAD)"

  build_and_restart() {
    pnpm install --frozen-lockfile
    pnpm --filter @ks/api build
    sudo systemctl restart ks-api
  }

  healthy() {
    for _ in $(seq 1 20); do
      curl -fsS http://127.0.0.1:4000/health >/dev/null && return 0
      sleep 3
    done
    return 1
  }

  if [ -f /opt/ks-club/.env.backup ]; then ./infra/scripts/backup.sh || echo "WARN: backup failed"; fi

  git fetch --quiet origin
  git checkout --quiet "$NEW"
  pnpm install --frozen-lockfile
  pnpm --filter @ks/api build

  # Migrations run before the restart. Keep them additive (add columns/tables) so a rollback still works.
  (cd apps/api && set -a && . /opt/ks-club/.env.api && set +a && node dist/migrate.js)

  sudo systemctl restart ks-api
  if healthy; then echo "deployed $NEW"; exit 0; fi

  echo "health check failed, rolling back to $PREV"
  git checkout --quiet "$PREV"
  build_and_restart
  exit 1
}
