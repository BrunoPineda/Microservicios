# Script PowerShell para instalar todas las dependencias

Write-Host "📦 Instalando dependencias de todos los servicios..." -ForegroundColor Green

$rootPath = Split-Path -Parent $PSScriptRoot
Set-Location $rootPath

# Instalar utils
Write-Host "`n📦 Instalando dependencias de utils..." -ForegroundColor Yellow
Set-Location "$rootPath\utils"
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error instalando dependencias de utils" -ForegroundColor Red
    exit 1
}

# Instalar servicios backend
$services = @(
    "api-gateway",
    "clients",
    "quotes",
    "risk-engine",
    "pricing",
    "notifications"
)

foreach ($service in $services) {
    Write-Host "`n📦 Instalando dependencias de $service..." -ForegroundColor Yellow
    Set-Location "$rootPath\backend\$service"
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Error instalando dependencias de $service" -ForegroundColor Red
        exit 1
    }
}

# Instalar frontend
Write-Host "`n📦 Instalando dependencias del frontend..." -ForegroundColor Yellow
Set-Location "$rootPath\frontend"
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error instalando dependencias del frontend" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Todas las dependencias instaladas correctamente!" -ForegroundColor Green
Set-Location $rootPath

