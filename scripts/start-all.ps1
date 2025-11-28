# Script PowerShell para iniciar todos los servicios en Windows

Write-Host "🚀 Iniciando todos los servicios del sistema de cotización..." -ForegroundColor Green

# Función para iniciar un servicio en nueva ventana
function Start-ServiceInWindow {
    param(
        [string]$ServiceName,
        [string]$Path,
        [string]$Port
    )
    
    Write-Host "📦 Iniciando $ServiceName en puerto $Port..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Path'; npm run dev" -WindowStyle Normal
    Start-Sleep -Seconds 2
}

# Cambiar al directorio raíz del proyecto
$rootPath = Split-Path -Parent $PSScriptRoot
Set-Location $rootPath

# Iniciar servicios backend
Start-ServiceInWindow "API Gateway" "$rootPath\backend\api-gateway" "3000"
Start-ServiceInWindow "Clients Service" "$rootPath\backend\clients" "3001"
Start-ServiceInWindow "Quotes Service" "$rootPath\backend\quotes" "3002"
Start-ServiceInWindow "Risk Engine Service" "$rootPath\backend\risk-engine" "3003"
Start-ServiceInWindow "Pricing Service" "$rootPath\backend\pricing" "3004"
Start-ServiceInWindow "Notifications Service" "$rootPath\backend\notifications" "3005"

# Esperar un poco antes de iniciar el frontend
Start-Sleep -Seconds 3

# Iniciar frontend
Write-Host "🌐 Iniciando Frontend..." -ForegroundColor Yellow
Start-ServiceInWindow "Frontend" "$rootPath\frontend" "5173"

Write-Host "`n✅ Todos los servicios iniciados!" -ForegroundColor Green
Write-Host "`n📡 Servicios disponibles:" -ForegroundColor Cyan
Write-Host "  - API Gateway: http://localhost:3000" -ForegroundColor White
Write-Host "  - Clients Service: http://localhost:3001" -ForegroundColor White
Write-Host "  - Quotes Service: http://localhost:3002" -ForegroundColor White
Write-Host "  - Risk Engine: http://localhost:3003" -ForegroundColor White
Write-Host "  - Pricing Service: http://localhost:3004" -ForegroundColor White
Write-Host "  - Notifications: http://localhost:3005" -ForegroundColor White
Write-Host "  - Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "`n⚠️  Presiona Ctrl+C en esta ventana para cerrar todos los servicios" -ForegroundColor Yellow

# Mantener la ventana abierta
Write-Host "`nPresiona cualquier tecla para salir..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

