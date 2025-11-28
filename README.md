# Sistema de Cotización de Préstamos Hipotecarios

## 🎯 Objetivo del Proyecto

Plataforma distribuida basada en microservicios que permite a los clientes:
1. Registrar su perfil financiero y propiedad
2. Solicitar una cotización de préstamo hipotecario
3. Recibir una oferta automática con tasa, TCEA y cuota mensual basada en evaluación de riesgo y pricing

## 📁 Estructura del Proyecto

```
Joss/
├── backend/
│   ├── api-gateway/          # API Gateway (puerta de entrada)
│   ├── clients/              # Microservicio de clientes
│   ├── quotes/               # Microservicio de cotizaciones
│   ├── risk-engine/          # Motor de evaluación de riesgo
│   ├── pricing/              # Motor de pricing
│   ├── notifications/        # Servicio de notificaciones
│   └── events/               # Sistema de eventos compartido
├── frontend/                 # Interfaz web
├── utils/                    # Utilidades y configuración de BD
│   └── database/             # Configuración de PostgreSQL
└── docker/                   # Configuración Docker Compose
```

## 🏗️ Arquitectura

### Microservicios

1. **API Gateway**: Punto de entrada único, enrutamiento y autenticación
2. **Clients**: Gestión de perfiles financieros y propiedades
3. **Quotes**: Gestión del ciclo de vida de cotizaciones
4. **Risk Engine**: Evaluación de riesgo crediticio
5. **Pricing**: Cálculo de tasas y cuotas
6. **Notifications**: Envío de notificaciones

### Patrones Implementados

- **Microservicios**: Separación de responsabilidades
- **Event-Driven Architecture**: Comunicación asíncrona mediante eventos
- **Saga Pattern**: Orquestación de transacciones distribuidas
- **CQRS**: Separación de comandos y consultas
- **Outbox Pattern**: Garantía de entrega de eventos
- **DDD**: Bounded contexts y agregados

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+
- Docker y Docker Compose
- PostgreSQL (o usar Neon DB proporcionada)

### Instalación

```bash
# Instalar dependencias de cada microservicio
cd backend/api-gateway && npm install
cd ../clients && npm install
cd ../quotes && npm install
cd ../risk-engine && npm install
cd ../pricing && npm install
cd ../notifications && npm install

# Instalar dependencias del frontend
cd ../../frontend && npm install
```

### Configuración

1. Configurar la conexión a la base de datos en `utils/database/config.js`
2. Las variables de entorno están en `.env.example` de cada servicio

### Ejecución

```bash
# Iniciar todos los servicios con Docker Compose
docker-compose up -d

# O ejecutar manualmente cada servicio
npm run dev  # En cada directorio de microservicio
```

## 📊 Flujo de Cotización

1. Cliente registra perfil → **Clients Service**
2. Cliente solicita cotización → **Quotes Service**
3. Evaluación de riesgo → **Risk Engine**
4. Cálculo de pricing → **Pricing Service**
5. Generación de oferta → **Quotes Service**
6. Notificación al cliente → **Notifications Service**

## 🧪 Pruebas

```bash
# Ejecutar pruebas unitarias
npm test  # En cada microservicio

# Ejecutar todas las pruebas
npm run test:all
```

## 📚 Documentación

Ver `docs/` para documentación técnica completa:
- Arquitectura C4
- Modelo de dominio (DDD)
- Esquemas de eventos
- APIs OpenAPI

## 🔧 Tecnologías

- **Backend**: Node.js, Express, TypeScript
- **Base de Datos**: PostgreSQL (Neon)
- **Eventos**: RabbitMQ / Kafka
- **Frontend**: React, TypeScript
- **Testing**: Jest
- **Docker**: Containerización

## 👥 Autores

Equipo de desarrollo

## 📄 Licencia

MIT


