# Correctif QA: execution explicite des modules de tests Django.
# Sans migrations destructrices, sans suppression des volumes.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Checked {
    param([string[]]$ComposeArgs)
    & docker compose @ComposeArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Commande Docker Compose echouee (code $LASTEXITCODE)."
    }
}

Write-Host '1/6 - Etat des containers...'
Checked -ComposeArgs @('ps')

Write-Host '2/6 - Django system checks...'
Checked -ComposeArgs @('exec','-T','backend','python','manage.py','check')

Write-Host '3/6 - Verification des migrations...'
Checked -ComposeArgs @('exec','-T','backend','python','manage.py','makemigrations','--check','--dry-run')

Write-Host '4/6 - Tests Django (base TEST separee, sans effacer la base reelle)...'
# Ne pas utiliser "manage.py test apps" : la decouverte globale entre en conflit
# avec les sous-dossiers apps/accounts/tests/ et apps/core/tests/.
# Ces noms complets evitent cette collision et couvrent les tests du projet.
$testModules = @(
    'apps.accounts.tests.test_dashboard_containers',
    'apps.accounts.tests.test_password_change',
    'apps.accounts.tests.test_role_based_access',
    'apps.accounts.tests.test_seed_roles',
    'apps.companies.tests_company_and_quays',
    'apps.companies.tests_port_catalog',
    'apps.companies.tests_port_space',
    'apps.core.tests.test_final_qa_dataset',
    'apps.core.tests.test_permissions',
    'apps.core.tests.test_security_endpoints',
    'apps.finance.tests',
    'apps.monitoring.tests',
    'apps.operations.tests_dashboard'
)
$testCommand = @('exec','-T','backend','python','manage.py','test') + $testModules + @('--settings=config.settings_test','--verbosity','1','--noinput')
Checked -ComposeArgs $testCommand

Write-Host '5/6 - Verification endpoint API local...'
$portValue = '8080'
$line = Get-Content (Join-Path $PSScriptRoot '.env') | Where-Object { $_ -match '^HTTP_PORT=' } | Select-Object -Last 1
if ($line) { $portValue = ($line -split '=',2)[1] }
$base = "http://127.0.0.1:$portValue"
$response = Invoke-WebRequest -Uri "$base/api/health/" -UseBasicParsing -TimeoutSec 10
if ($response.StatusCode -ne 200) { throw 'HTTP /api/health/ ne repond pas 200.' }
foreach ($path in @('/api/accounts/users/','/api/clients/clients/','/api/finance/invoices/')) {
    try {
        $r = Invoke-WebRequest -Uri "$base$path" -UseBasicParsing -TimeoutSec 10
        throw "Acces anonyme inattendu: $path repond $($r.StatusCode)"
    }
    catch {
        if (-not $_.Exception.Response) { throw }
        $status = [int]$_.Exception.Response.StatusCode
        if ($status -notin @(401,403)) { throw "Protection incorrecte $path : HTTP $status" }
        Write-Host "OK $path : HTTP $status pour anonyme"
    }
}

Write-Host '6/6 - Verification des images en conteneur...'
Checked -ComposeArgs @('exec','-T','backend','python','manage.py','verify_qa_assets','--strict')
Write-Host 'PASS : controles ci-dessus termines. Validation visuelle manuelle encore necessaire.'
