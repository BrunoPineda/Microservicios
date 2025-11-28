@echo off
title Instalando Dependencias
color 0B

echo.
echo ========================================
echo   INSTALANDO DEPENDENCIAS
echo ========================================
echo.

echo [1/8] Instalando dependencias de utils...
cd utils
call npm install
if errorlevel 1 (
    echo ERROR instalando utils
    pause
    exit /b 1
)
cd ..

echo.
echo [2/8] Instalando dependencias de API Gateway...
cd backend\api-gateway
call npm install
if errorlevel 1 (
    echo ERROR instalando API Gateway
    pause
    exit /b 1
)
cd ..\..

echo.
echo [3/8] Instalando dependencias de Clients Service...
cd backend\clients
call npm install
if errorlevel 1 (
    echo ERROR instalando Clients Service
    pause
    exit /b 1
)
cd ..\..

echo.
echo [4/8] Instalando dependencias de Quotes Service...
cd backend\quotes
call npm install
if errorlevel 1 (
    echo ERROR instalando Quotes Service
    pause
    exit /b 1
)
cd ..\..

echo.
echo [5/8] Instalando dependencias de Risk Engine...
cd backend\risk-engine
call npm install
if errorlevel 1 (
    echo ERROR instalando Risk Engine
    pause
    exit /b 1
)
cd ..\..

echo.
echo [6/8] Instalando dependencias de Pricing Service...
cd backend\pricing
call npm install
if errorlevel 1 (
    echo ERROR instalando Pricing Service
    pause
    exit /b 1
)
cd ..\..

echo.
echo [7/8] Instalando dependencias de Notifications Service...
cd backend\notifications
call npm install
if errorlevel 1 (
    echo ERROR instalando Notifications Service
    pause
    exit /b 1
)
cd ..\..

echo.
echo [8/8] Instalando dependencias del Frontend...
cd frontend
call npm install
if errorlevel 1 (
    echo ERROR instalando Frontend
    pause
    exit /b 1
)
cd ..

echo.
echo ========================================
echo   INSTALACION COMPLETADA
echo ========================================
echo.
echo Todas las dependencias han sido instaladas correctamente.
echo.
echo Ahora puedes ejecutar: start.bat
echo.
pause

