#!/bin/sh
set -eu
cd "$(dirname "$0")"
[ -f .env ] || { echo 'Missing .env. Keep the previous configuration.' >&2; exit 1; }
docker compose up --build -d
docker compose exec -T backend python manage.py seed_ports_catalog
docker compose exec -T backend python manage.py ensure_admin_roles
docker compose ps
