#!/bin/sh
# Sunucuda cron ile çalışır: GHCR'da yeni docs image'ı varsa çeker ve container'ı yeniler.
# Image değişmediyse `up -d` container'a dokunmaz, yani her çalışmada kesinti olmaz.
#
# Kurulum (docker-compose.yml'ın durduğu klasörde):
#   chmod +x deploy/update.sh
#   crontab -e
#   */5 * * * * /<docs-klasörü>/deploy/update.sh >> /tmp/harjs-docs-update.log 2>&1
set -eu
cd "$(dirname "$0")/.."
docker compose pull -q docs
docker compose up -d --no-build docs
docker image prune -f > /dev/null
