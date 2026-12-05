# Update an existing local PortConnect installation, retaining its Compose project and data.
param([Parameter(Mandatory=$true)][string]$OldProjectPath)
$ErrorActionPreference = 'Stop'
$old = (Resolve-Path -LiteralPath $OldProjectPath).Path
$new = $PSScriptRoot
if ($old -eq $new) { throw 'Extract the new ZIP in a different folder first.' }
if (!(Test-Path (Join-Path $old '.env')) -or !(Test-Path (Join-Path $old 'docker-compose.yml'))) { throw 'Old folder must contain .env and docker-compose.yml.' }
if (Test-Path (Join-Path $new '.env')) { throw 'New folder already contains .env. Do not overwrite it; use a fresh extraction or investigate.' }
function DC([string]$folder, [string[]]$cmd) {
    Push-Location $folder
    try { & docker compose @cmd; if ($LASTEXITCODE -ne 0) { throw "Docker Compose failed: $($cmd -join ' ')" } }
    finally { Pop-Location }
}
$config = (DC $old @('config','--format','json') | Out-String | ConvertFrom-Json)
$project = $config.name
if (!$project) { throw 'Cannot identify old Compose project.' }
$db = (DC $old @('ps','-q','db') | Out-String).Trim()
$backend = (DC $old @('ps','-q','backend') | Out-String).Trim()
if (!$db -or !$backend) { throw 'Start your old project first. Existing db and backend must be running.' }
$oldEnv = Join-Path $old '.env'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$backup = Join-Path (Split-Path $new -Parent) "PortConnect-backup-$stamp"
New-Item -ItemType Directory -Path $backup | Out-Null
Copy-Item -LiteralPath $oldEnv -Destination (Join-Path $backup 'original.env')
# Retain credentials and effective Compose name, even if the old env omitted the name.
$content = [IO.File]::ReadAllText($oldEnv)
$content = [regex]::Replace($content,'(?m)^[ \t]*COMPOSE_PROJECT_NAME[ \t]*=.*(?:\r?\n|$)','')
$content = "COMPOSE_PROJECT_NAME=$project`r`n" + $content
[IO.File]::WriteAllText((Join-Path $new '.env'),$content)
$newConfig = (DC $new @('config','--format','json') | Out-String | ConvertFrom-Json)
if (!$config.volumes.postgres_data.name -or !$config.volumes.media_volume.name -or $newConfig.name -ne $project -or $newConfig.volumes.postgres_data.name -ne $config.volumes.postgres_data.name -or $newConfig.volumes.media_volume.name -ne $config.volumes.media_volume.name) { throw 'Project or volume mismatch. No upgrade performed.' }
foreach ($key in @('POSTGRES_DB','POSTGRES_USER','POSTGRES_PASSWORD')) {
    if ($newConfig.services.db.environment.$key -ne $config.services.db.environment.$key) { throw "Database setting mismatch: $key" }
}
Write-Host "Existing project: $project. Building new images before stopping the old application."
DC $new @('build')
# Pause app writes for the backup; DB stays running. No volume deletion.
$paused = $false
$upgradeStarted = $false
try {
    $paused = $true
    DC $old @('stop','nginx','backend')
    DC $old @('exec','-T','db','sh','-c','pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /tmp/portconnect-backup.dump && pg_restore -l /tmp/portconnect-backup.dump >/dev/null')
    & docker cp "${db}:/tmp/portconnect-backup.dump" (Join-Path $backup 'postgres.dump')
    if ($LASTEXITCODE -ne 0 -or (Get-Item (Join-Path $backup 'postgres.dump')).Length -le 0) { throw 'Database backup failed.' }
    & docker cp "${backend}:/app/media" (Join-Path $backup 'media')
    if ($LASTEXITCODE -ne 0) { throw 'Media backup failed.' }
    DC $old @('exec','-T','db','rm','-f','/tmp/portconnect-backup.dump')
    Write-Host "Backup saved: $backup. Keep it private (contains secrets and data)."
    $upgradeStarted = $true
    DC $new @('up','-d','--force-recreate','frontend','backend','nginx')
    DC $new @('exec','-T','backend','python','manage.py','check')
    DC $new @('exec','-T','backend','python','manage.py','seed_verified_quays')
    DC $new @('ps','-a')
    Push-Location $new
    try { & (Join-Path $new 'RUN_TESTS.ps1') } finally { Pop-Location }
    Write-Host "Upgrade and automated checks completed. Open the previous URL, Ctrl+F5, and check your original data."
} catch {
    if ($paused -and !$upgradeStarted) { try { DC $old @('start','backend','nginx') } catch { Write-Warning 'Could not restart old app automatically.' } }
    if ($upgradeStarted) { Write-Warning 'Upgrade started; do not downgrade code against a migrated DB without checking compatibility. Keep old files and backup.' }
    throw
}
