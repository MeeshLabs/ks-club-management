#!/usr/bin/env bash
# Writes nginx "set_real_ip_from" lines for Cloudflare's published ranges, then reloads nginx.
# Run on the VM: sudo ./update-cloudflare-ips.sh   (also good as a monthly cron)
set -euo pipefail
OUT=/etc/nginx/cloudflare-ips.conf
{
  echo "# generated $(date -u +%FT%TZ) from https://www.cloudflare.com/ips/"
  for url in https://www.cloudflare.com/ips-v4 https://www.cloudflare.com/ips-v6; do
    curl -fsS "$url" | sed 's/^/set_real_ip_from /; s/$/;/'
    echo
  done
} > "$OUT.tmp"
mv "$OUT.tmp" "$OUT"
nginx -t && systemctl reload nginx
echo "updated $OUT"
