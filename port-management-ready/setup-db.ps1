param(
    [switch]$Demo,
    [switch]$SkipAdmin
)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Run-Docker {
    & docker compose @args
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose failed (exit code $LASTEXITCODE). Check: docker compose logs --tail=100 backend"
    }
}

Write-Host 'Step 1: Initializing standard roles (idempotent)...'
Run-Docker exec -T backend python manage.py seed_roles
Write-Host 'Step 2: Add missing permissions; initialize default roles once (never overwrite saved assignments)...'
Run-Docker exec -T backend python manage.py seed_permissions

Write-Host 'Step 3: Importing original ports and world catalogue without overwriting existing records...'
Run-Docker exec -T backend python manage.py seed_ports_catalog

if ($Demo) {
    Write-Host 'Step 3: Loading DEMONSTRATION business records (not real data)...'
    Run-Docker exec -T backend python manage.py seed_full_data
} else {
    Write-Host 'Business tables left empty. To add demo data later: .\setup-db.ps1 -Demo -SkipAdmin'
}

if (-not $SkipAdmin) {
    Write-Host 'Step 4: Create your own administrator account (no default password).'
    Write-Host 'Type username, email and a strong password; the password is not shown.'
    Run-Docker exec backend python manage.py createsuperuser
}
Run-Docker exec -T backend python manage.py ensure_admin_roles
Write-Host 'Database setup completed. Open http://localhost:8080'
