$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path .env)) {
    $content = Get-Content .env.example -Raw
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $bytes1 = New-Object byte[] 48
        $bytes2 = New-Object byte[] 64
        $rng.GetBytes($bytes1)
        $rng.GetBytes($bytes2)
        $password = [Convert]::ToBase64String($bytes1).Replace('+','-').Replace('/','_').TrimEnd('=')
        $secret = [Convert]::ToBase64String($bytes2).Replace('+','-').Replace('/','_').TrimEnd('=')
    } finally { $rng.Dispose() }
    $content = $content.Replace('CHANGE_ME_RANDOM_PASSWORD', $password).Replace('CHANGE_ME_RANDOM_DJANGO_SECRET', $secret)
    [System.IO.File]::WriteAllText((Join-Path $PSScriptRoot '.env'), $content)
    Write-Host 'Generated .env with random secrets. Set domain/HTTPS before public exposure.'
}
docker compose up --build -d
if ($LASTEXITCODE -ne 0) { throw 'Docker build/start failed; inspect docker compose logs.' }
docker compose ps
Write-Host ('Local application: ' + (Get-Content .env | Where-Object { $_ -match '^FRONTEND_URL=' } | Select-Object -Last 1).Split('=',2)[1])
