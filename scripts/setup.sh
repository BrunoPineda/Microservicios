#!/bin/bash

# Script de configuración inicial del proyecto

echo "🚀 Configurando proyecto de Cotización de Préstamos Hipotecarios..."

# Instalar dependencias de utils
echo "📦 Instalando dependencias de utils..."
cd utils && npm install && cd ..

# Instalar dependencias de cada microservicio
echo "📦 Instalando dependencias de microservicios..."
cd backend/api-gateway && npm install && cd ../..
cd backend/clients && npm install && cd ../..
cd backend/quotes && npm install && cd ../..
cd backend/risk-engine && npm install && cd ../..
cd backend/pricing && npm install && cd ../..
cd backend/notifications && npm install && cd ../..

# Instalar dependencias del frontend
echo "📦 Instalando dependencias del frontend..."
cd frontend && npm install && cd ..

# Ejecutar migraciones de base de datos
echo "🗄️ Ejecutando migraciones de base de datos..."
cd utils && npm run migrate && cd ..

echo "✅ Configuración completada!"
echo ""
echo "Para iniciar los servicios:"
echo "  - Backend: cd backend/[servicio] && npm run dev"
echo "  - Frontend: cd frontend && npm run dev"
echo "  - Docker: docker-compose up -d (desde carpeta docker/)"


