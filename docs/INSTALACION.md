# Guía de Instalación

## Requisitos Previos

- Node.js 18 o superior
- npm o yarn
- PostgreSQL (o usar la base de datos Neon proporcionada)
- Docker y Docker Compose (opcional, para ejecutar con contenedores)

## Instalación Manual

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd Joss
```

### 2. Instalar dependencias

#### Utils
```bash
cd utils
npm install
```

#### Microservicios Backend
```bash
# API Gateway
cd ../backend/api-gateway
npm install

# Clients Service
cd ../clients
npm install

# Quotes Service
cd ../quotes
npm install

# Risk Engine Service
cd ../risk-engine
npm install

# Pricing Service
cd ../pricing
npm install

# Notifications Service
cd ../notifications
npm install
```

#### Frontend
```bash
cd ../../frontend
npm install
```

### 3. Configurar variables de entorno

Copia los archivos `.env.example` a `.env` en cada servicio y ajusta las configuraciones según sea necesario.

### 4. Ejecutar migraciones de base de datos

```bash
cd utils
npm run migrate
```

Esto creará las tablas necesarias en la base de datos PostgreSQL.

### 5. Iniciar servicios

#### Opción A: Iniciar manualmente cada servicio

En terminales separadas:

```bash
# Terminal 1 - API Gateway
cd backend/api-gateway
npm run dev

# Terminal 2 - Clients Service
cd backend/clients
npm run dev

# Terminal 3 - Quotes Service
cd backend/quotes
npm run dev

# Terminal 4 - Risk Engine Service
cd backend/risk-engine
npm run dev

# Terminal 5 - Pricing Service
cd backend/pricing
npm run dev

# Terminal 6 - Notifications Service
cd backend/notifications
npm run dev

# Terminal 7 - Frontend
cd frontend
npm run dev
```

#### Opción B: Usar script de inicio (Linux/Mac)

```bash
chmod +x scripts/start-all.sh
./scripts/start-all.sh
```

## Instalación con Docker

### 1. Construir y ejecutar con Docker Compose

```bash
cd docker
docker-compose up -d
```

Esto iniciará todos los servicios en contenedores.

### 2. Ver logs

```bash
docker-compose logs -f
```

### 3. Detener servicios

```bash
docker-compose down
```

## Verificación

Una vez iniciados todos los servicios:

- **API Gateway**: http://localhost:3000/health
- **Clients Service**: http://localhost:3001/health
- **Quotes Service**: http://localhost:3002/health
- **Risk Engine Service**: http://localhost:3003/health
- **Pricing Service**: http://localhost:3004/health
- **Notifications Service**: http://localhost:3005/health
- **Frontend**: http://localhost:5173

## Ejecutar Pruebas

```bash
# En cada servicio
cd backend/[servicio]
npm test

# Ejecutar todas las pruebas
# (requiere configuración adicional de script en package.json raíz)
```

## Solución de Problemas

### Error de conexión a base de datos

Verifica que la cadena de conexión en `utils/database/config.js` sea correcta y que la base de datos esté accesible.

### Puerto ya en uso

Si un puerto está ocupado, cambia el `PORT` en el archivo `.env` del servicio correspondiente.

### Dependencias faltantes

Ejecuta `npm install` en cada directorio de servicio.


