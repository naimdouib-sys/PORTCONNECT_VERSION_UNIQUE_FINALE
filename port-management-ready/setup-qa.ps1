param([switch]$ResetQaPasswords)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not (Test-Path (Join-Path $PSScriptRoot '.env'))) {
    throw 'Aucun .env trouvé. Lancez deploy.ps1 ou update.ps1 avant ce script.'
}
# Test credentials should never be placed on a publicly accessible deployment.
$bind = (Get-Content (Join-Path $PSScriptRoot '.env') | Where-Object { $_ -match '^BIND_ADDRESS=' } | Select-Object -Last 1)
if ($bind -and $bind -notmatch '^BIND_ADDRESS=(127\.0\.0\.1|localhost)$') {
    throw 'Création de comptes QA bloquée: BIND_ADDRESS non local. Ne créez pas ces comptes sur un serveur public.'
}
$frontendUrl = (Get-Content (Join-Path $PSScriptRoot '.env') | Where-Object { $_ -match '^FRONTEND_URL=' } | Select-Object -Last 1)
if ($frontendUrl -and $frontendUrl -notmatch '^FRONTEND_URL=http://(localhost|127\.0\.0\.1)(:[0-9]+)?/?$') {
    throw 'Comptes fictifs QA bloqués: FRONTEND_URL n’est pas une URL HTTP locale.'
}
$backend = (& docker compose ps -q backend)
if ($LASTEXITCODE -ne 0 -or -not $backend) {
    throw 'Conteneur backend introuvable. Vérifiez docker compose ps.'
}
$backend = $backend.Trim()
# Store passwords OUTSIDE the extracted project/OneDrive folder.
$directory = Join-Path $env:LOCALAPPDATA 'PortManagementQA'
New-Item -ItemType Directory -Force -Path $directory | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$destination = Join-Path $directory ("qa-credentials-$stamp.csv")
$remotePath = '/tmp/pmqa_credentials.csv'
try {
    $command = @('compose','exec','-T','backend','python','manage.py','seed_qa_dataset','--credentials-file',$remotePath)
    if ($ResetQaPasswords) { $command += '--reset-qa-passwords' }
    & docker @command
    if ($LASTEXITCODE -ne 0) { throw 'Échec import QA. Voir les logs Django.' }
    & docker cp "${backend}:$remotePath" $destination
    if ($LASTEXITCODE -ne 0) { throw 'Import QA effectué, mais échec copie des identifiants.' }
    # Windows: limit read access to current user; Windows may have inherited OneDrive ACLs.
    $user = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
    & icacls.exe $directory /inheritance:r /grant:r "${user}:(OI)(CI)F" /Q | Out-Null
    & icacls.exe $destination /inheritance:r /grant:r "${user}:F" /Q | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Warning 'Vérifiez les permissions Windows du fichier de mots de passe.' }
} finally {
    & docker compose exec -T backend rm -f $remotePath | Out-Null
}
Write-Host ''
Write-Host 'JEU QA: comptes fictifs créés ou conservés; aucune donnée réelle modifiée.'
Write-Host "Liste locale des utilisateurs/mots de passe: $destination"
Write-Host 'IMPORTANT: CSV sensible stocké dans AppData Local (hors OneDrive). Ne le partagez jamais.'
Write-Host 'Si un compte existe déjà, le CSV affiche EXISTANT: son ancien mot de passe est conservé.'
Write-Host 'Pour régénérer UNIQUEMENT les 7 mots de passe QA: .\setup-qa.ps1 -ResetQaPasswords'
