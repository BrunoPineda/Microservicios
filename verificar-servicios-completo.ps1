# Script para verificar todos los servicios
Write-Host "`n🔍 Verificando servicios del sistema...`n" -ForegroundColor Cyan

$services = @(
    @{ Name = "API Gateway"; Port = 3000; Path = "/health" },
    @{ Name = "Clients Service"; Port = 3001; Path = "/health" },
    @{ Name = "Quotes Service"; Port = 3002; Path = "/health" },
    @{ Name = "Risk Engine"; Port = 3003; Path = "/health" },
    @{ Name = "Pricing Service"; Port = 3004; Path = "/health" },
    @{ Name = "Notifications Service"; Port = 3005; Path = "/health" },
    @{ Name = "Frontend"; Port = 5173; Path = "/" }
)

foreach ($service in $services) {
    $url = "http://localhost:$($service.Port)$($service.Path)"
    try {
        $response = Invoke-WebRequest -Uri $url -TimeoutSec 2 -ErrorAction Stop
        Write-Host "✅ $($service.Name) (Puerto $($service.Port)) - OK" -ForegroundColor Green
    } catch {
        Write-Host "❌ $($service.Name) (Puerto $($service.Port)) - No disponible" -ForegroundColor Red
    }
}

Write-Host "`n📊 Dashboard Admin disponible en: http://localhost:5173 (pestaña 'Panel Administración')" -ForegroundColor Cyan
Write-Host "📡 WebSocket activo en: http://localhost:3005`n" -ForegroundColor Cyan

