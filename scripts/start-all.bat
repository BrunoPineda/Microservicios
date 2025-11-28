@echo off
echo 🚀 Iniciando todos los servicios del sistema de cotización...

REM Cambiar al directorio raíz
cd /d %~dp0\..

REM Iniciar servicios en ventanas separadas
start "API Gateway" cmd /k "cd backend\api-gateway && npm run dev"
timeout /t 2 /nobreak >nul

start "Clients Service" cmd /k "cd backend\clients && npm run dev"
timeout /t 2 /nobreak >nul

start "Quotes Service" cmd /k "cd backend\quotes && npm run dev"
timeout /t 2 /nobreak >nul

start "Risk Engine" cmd /k "cd backend\risk-engine && npm run dev"
timeout /t 2 /nobreak >nul

start "Pricing Service" cmd /k "cd backend\pricing && npm run dev"
timeout /t 2 /nobreak >nul

start "Notifications Service" cmd /k "cd backend\notifications && npm run dev"
timeout /t 2 /nobreak >nul

timeout /t 3 /nobreak >nul

start "Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ Todos los servicios iniciados!
echo.
echo 📡 Servicios disponibles:
echo   - API Gateway: http://localhost:3000
echo   - Clients Service: http://localhost:3001
echo   - Quotes Service: http://localhost:3002
echo   - Risk Engine: http://localhost:3003
echo   - Pricing Service: http://localhost:3004
echo   - Notifications: http://localhost:3005
echo   - Frontend: http://localhost:5173
echo.
pause

