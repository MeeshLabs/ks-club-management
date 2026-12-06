#!/usr/bin/env bash
# Nightly Postgres dump to a private R2 bucket. Cron on the VM:
#   15 2 * * *  /opt/ks-club/infra/scripts/backup.sh >> /var/log/ks-backup.log 2>&1
# Needs: pg_dump, gzip, aws cli. Env (from /opt/ks-club/.env.backup):
#   DATABASE_URL, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BACKUP_BUCKET
set -euo pipefail
set -a; source /opt/ks-club/.env.backup; set +a

STAMP=$(date -u +%Y%m%dT%H%M%SZ)
FILE="/tmp/ks-club-$STAMP.sql.gz"
pg_dump --no-owner --no-privileges "$DATABASE_URL" | gzip -9 > "$FILE"

AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID" AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY" \
  aws s3 cp "$FILE" "s3://$R2_BACKUP_BUCKET/postgres/$(basename "$FILE")" \
  --endpoint-url "https://$R2_ACCOUNT_ID.r2.cloudflarestorage.com" --region auto
rm -f "$FILE"
echo "backup ok: $STAMP"
# Retention: add an R2 lifecycle rule (e.g. delete after 90 days). Test a restore every quarter.
