@echo off
title Sistema de Cotizacion de Prestamos Hipotecarios
color 0A

echo.
echo ========================================
echo   SISTEMA DE COTIZACION DE PRESTAMOS
echo ========================================
echo.

echo [1/7] Iniciando API Gateway (Puerto 3000)...
start "API Gateway - Puerto 3000" cmd /k "cd backend\api-gateway && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/7] Iniciando Clients Service (Puerto 3001)...
start "Clients Service - Puerto 3001" cmd /k "cd backend\clients && npm run dev"

timeout /t 2 /nobreak >nul

echo [3/7] Iniciando Quotes Service (Puerto 3002)...
start "Quotes Service - Puerto 3002" cmd /k "cd backend\quotes && npm run dev"

timeout /t 2 /nobreak >nul

echo [4/7] Iniciando Risk Engine (Puerto 3003)...
start "Risk Engine - Puerto 3003" cmd /k "cd backend\risk-engine && npm run dev"

timeout /t 2 /nobreak >nul

echo [5/7] Iniciando Pricing Service (Puerto 3004)...
start "Pricing Service - Puerto 3004" cmd /k "cd backend\pricing && npm run dev"

timeout /t 2 /nobreak >nul

echo [6/7] Iniciando Notifications Service (Puerto 3005)...
start "Notifications Service - Puerto 3005" cmd /k "cd backend\notifications && npm run dev"

timeout /t 2 /nobreak >nul

echo [7/7] Iniciando Frontend (Puerto 5173)...
start "Frontend - Puerto 5173" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo   TODOS LOS SERVICIOS INICIADOS
echo ========================================
echo.
echo Servicios disponibles:
echo   - API Gateway:      http://localhost:3000
echo   - Clients Service:   http://localhost:3001
echo   - Quotes Service:   http://localhost:3002
echo   - Risk Engine:      http://localhost:3003
echo   - Pricing Service:  http://localhost:3004
echo   - Notifications:    http://localhost:3005
echo   - Frontend:         http://localhost:5173
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
echo (Los servicios continuaran ejecutandose)
pause >nul

