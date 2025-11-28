# Script para verificar que todos los servicios estén corriendo

Write-Host "🔍 Verificando servicios..." -ForegroundColor Cyan

$services = @(
    @{Name="API Gateway"; Port=3000; Path="/health"},
    @{Name="Clients Service"; Port=3001; Path="/health"},
    @{Name="Quotes Service"; Port=3002; Path="/health"},
    @{Name="Risk Engine"; Port=3003; Path="/health"},
    @{Name="Pricing Service"; Port=3004; Path="/health"},
    @{Name="Notifications Service"; Port=3005; Path="/health"}
)

foreach ($service in $services) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$($service.Port)$($service.Path)" -TimeoutSec 2 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ $($service.Name) (Puerto $($service.Port)) - OK" -ForegroundColor Green
        } else {
            Write-Host "⚠️  $($service.Name) (Puerto $($service.Port)) - Status: $($response.StatusCode)" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "❌ $($service.Name) (Puerto $($service.Port)) - NO RESPONDE" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
}

Write-Host "`n💡 Si algún servicio no responde, verifica que esté corriendo en su ventana de consola" -ForegroundColor Yellow

