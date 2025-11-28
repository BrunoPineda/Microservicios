#!/bin/bash

# Script para iniciar todos los servicios en desarrollo

echo "🚀 Iniciando todos los servicios..."

# Iniciar servicios en background
cd backend/api-gateway && npm run dev &
cd backend/clients && npm run dev &
cd backend/quotes && npm run dev &
cd backend/risk-engine && npm run dev &
cd backend/pricing && npm run dev &
cd backend/notifications && npm run dev &
cd ../../frontend && npm run dev &

echo "✅ Todos los servicios iniciados"
echo "📡 API Gateway: http://localhost:3000"
echo "🌐 Frontend: http://localhost:5173"

# Esperar a que el usuario presione Ctrl+C
trap "kill 0" EXIT
wait


