param(
    [Parameter(Mandatory = $true)]
    [string]$ClientId
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

if ($ClientId -notmatch '\.apps\.googleusercontent\.com$') {
    Write-Host "Xato: Client ID boajd formati *.apps.googleusercontent.com" -ForegroundColor Red
    exit 1
}

# backend/.env
$backendEnv = Join-Path $root "backend\.env"
$content = Get-Content $backendEnv -Raw
$content = $content -replace 'GOOGLE_CLIENT_ID="[^"]*"', "GOOGLE_CLIENT_ID=`"$ClientId`""
Set-Content $backendEnv $content -NoNewline

# web/.env
$webEnv = Join-Path $root "web\.env"
$webContent = Get-Content $webEnv -Raw
$webContent = $webContent -replace 'VITE_GOOGLE_CLIENT_ID=.*', "VITE_GOOGLE_CLIENT_ID=$ClientId"
Set-Content $webEnv $webContent -NoNewline

# mobile config
$mobileConfig = Join-Path $root "mobile\lib\services\config.dart"
$mobileContent = Get-Content $mobileConfig -Raw
$mobileContent = $mobileContent -replace "const String googleWebClientId = '[^']*';", "const String googleWebClientId = '$ClientId';"
Set-Content $mobileConfig $mobileContent -NoNewline

Write-Host ""
Write-Host "Tayyor! Google Client ID dar 3 joy navishtashud:" -ForegroundColor Green
Write-Host "  - backend/.env"
Write-Host "  - web/.env"
Write-Host "  - mobile/lib/services/config.dart"
Write-Host ""
Write-Host "Aknun serverhoro restart kuned:" -ForegroundColor Yellow
Write-Host "  cd backend && npm run dev"
Write-Host "  cd web && npm run dev"
