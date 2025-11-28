@echo off
title Reiniciando Sistema de Cotizacion
color 0A

echo.
echo ========================================
echo   REINICIANDO SISTEMA COMPLETO
echo ========================================
echo.

echo [1/2] Instalando dependencias...
echo.

echo Instalando dependencias del Frontend...
cd frontend
call npm install chart.js react-chartjs-2 socket.io-client
cd ..

echo.
echo Instalando dependencias del Notifications Service...
cd backend\notifications
call npm install socket.io
cd ..\..

echo.
echo [2/2] Iniciando todos los servicios...
echo.

echo Cerrando servicios anteriores (si existen)...
taskkill /F /IM node.exe /T >nul 2>&1
timeout /t 2 /nobreak >nul

echo.
echo Iniciando servicios...
call start.bat

echo.
echo ========================================
echo   SISTEMA REINICIADO
echo ========================================
echo.
echo Servicios disponibles:
echo   - API Gateway:      http://localhost:3000
echo   - Clients Service:   http://localhost:3001
echo   - Quotes Service:   http://localhost:3002
echo   - Risk Engine:      http://localhost:3003
echo   - Pricing Service:  http://localhost:3004
echo   - Notifications:    http://localhost:3005 (WebSocket activo)
echo   - Frontend:         http://localhost:5173
echo.
echo Presiona cualquier tecla para cerrar...
pause >nul

