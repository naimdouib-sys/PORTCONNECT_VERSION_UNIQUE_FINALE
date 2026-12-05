#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then
    if ! command -v python3 >/dev/null 2>&1; then echo 'Python3 required for first-time secret generation.'; exit 1; fi
    python3 - <<'PYSECRET'
from pathlib import Path
import secrets
content=Path('.env.example').read_text()
content=content.replace('CHANGE_ME_RANDOM_PASSWORD', secrets.token_urlsafe(40))
content=content.replace('CHANGE_ME_RANDOM_DJANGO_SECRET', secrets.token_urlsafe(64))
Path('.env').write_text(content)
print('Created .env with random local secrets. Configure domain/HTTPS before internet exposure.')
PYSECRET
fi
if ! command -v docker >/dev/null 2>&1; then echo 'Docker is not installed.'; exit 1; fi
docker compose up --build -d
printf '
Application: http://localhost:8080  (local access only by default)
'
docker compose ps
