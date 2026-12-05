# PFA Port Management - INSTALLATION NEUVE, INDEPENDANTE, NON DESTRUCTRICE
# Lancez dans PowerShell: Set-ExecutionPolicy -Scope Process Bypass; .\INSTALL_FROM_ZERO.ps1
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$Project = 'port-management-pfa-final-v1'
$Port = 8081
function RunCompose([string[]]$a) {
  & docker compose @a
  if ($LASTEXITCODE -ne 0) { throw "Docker Compose a echoue (exit $LASTEXITCODE): $($a -join ' ')" }
}
Write-Host "PORT MANAGEMENT - installation neuve sur http://localhost:$Port" -ForegroundColor Cyan
Write-Host 'AUCUN ancien dossier, image ou volume ne sera efface.'
& docker info *> $null
if ($LASTEXITCODE -ne 0) { throw 'Docker Desktop ne fonctionne pas. Demarrez-le avant de continuer.' }
if (Test-Path (Join-Path $PSScriptRoot '.env')) {
  throw 'Un .env existe deja dans ce dossier. Pour eviter de reutiliser des donnees, utilisez une extraction NEUVE du ZIP dans un autre dossier.'
}
# Refus de toucher un precedent deploiement du meme nom, y compris ses volumes.
$volumes = @(& docker volume ls --format '{{.Name}}')
if ($LASTEXITCODE -ne 0) { throw 'Impossible de lister les volumes Docker.' }
if (@($volumes | Where-Object { $_ -like "${Project}_*" }).Count -gt 0) {
  throw "Volumes existants pour $Project. Rien ne sera ecrase. Conservez les donnees ou contactez-nous avant un nouvel essai."
}
$oldContainers = @(& docker ps -aq --filter "label=com.docker.compose.project=$Project")
if ($LASTEXITCODE -ne 0) { throw 'Impossible de verifier les conteneurs.' }
if (@($oldContainers | Where-Object { $_ }).Count -gt 0) {
  throw "Conteneurs existants du projet $Project. Installation suspendue sans effacement."
}
Write-Host '[1/6] Secrets neufs et configuration isolee...'
& (Join-Path $PSScriptRoot 'deploy.ps1')
if (-not $?) { throw 'Deploy a echoue.' }
if ($LASTEXITCODE -ne 0) { throw 'Deploy a echoue.' }
Write-Host '[2/6] Roles et permissions standards...'
RunCompose -a @('exec','-T','backend','python','manage.py','seed_roles')
RunCompose -a @('exec','-T','backend','python','manage.py','seed_permissions')
RunCompose -a @('exec','-T','backend','python','manage.py','ensure_admin_roles')
Write-Host '[3/6] Catalogue, images originales, quais references et bateaux archives...'
RunCompose -a @('exec','-T','backend','python','manage.py','seed_ports_catalog')
RunCompose -a @('exec','-T','backend','python','manage.py','seed_verified_quays')
RunCompose -a @('exec','-T','backend','python','manage.py','restore_archived_boats')
Write-Host '[4/6] Donnees fictives et 7 comptes QA (mots de passe aleatoires)...'
& (Join-Path $PSScriptRoot 'setup-qa.ps1')
if (-not $?) { throw 'Creation des comptes QA echouee.' }
Write-Host '[5/6] Verification conteneurs...'
RunCompose -a @('ps')
Write-Host '[6/6] Tests backend / API sur base TEST isolee...'
try {
  & (Join-Path $PSScriptRoot 'RUN_TESTS.ps1')
  if (-not $?) { throw 'Tests incomplets.' }
  Write-Host 'Les tests automatises ont termine; test visuel navigateur encore necessaire.' -ForegroundColor Green
} catch {
  Write-Warning "Certains tests ont echoue: $($_.Exception.Message)"
  Write-Warning 'L application reste installee. Ne la considerez pas encore entierement validee.'
  Write-Warning 'Envoyez les erreurs affichees pour correction.'
}
Write-Host "APPLICATION: http://localhost:$Port" -ForegroundColor Green
Write-Host "CSV identifiants QA PRIVE: $env:LOCALAPPDATA\PortManagementQA" -ForegroundColor Yellow
Write-Host 'Pour verifier: docker compose ps ; pour logs: docker compose logs --tail=100 backend'
Write-Host 'Les comptes QA sont fictifs, a utiliser uniquement en local. Aucun ancien Docker n a ete supprime.'
