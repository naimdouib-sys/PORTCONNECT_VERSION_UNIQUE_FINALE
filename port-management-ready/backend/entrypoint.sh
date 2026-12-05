#!/bin/sh
set -eu
# PostgreSQL and Redis are healthy by docker-compose depends_on.
echo 'Applying safe forward migrations (never flush/reset database)...'
python manage.py migrate --noinput
if [ "${PORTS_AUTO_SEED:-1}" = "1" ]; then
  echo "Importing preserved and world port catalogue (without overwriting existing records)..."
  python manage.py seed_ports_catalog
fi
python manage.py ensure_admin_roles
if [ "${RESTORE_ORIGINAL_BOATS:-1}" = "1" ]; then
  python manage.py restore_archived_boats
fi
python manage.py collectstatic --noinput --clear
exec "$@"
