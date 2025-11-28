# 🚀 Inicio Rápido

## Paso 1: Instalar Dependencias

### Opción A: Script Automático (Windows PowerShell)
```powershell
.\scripts\install-all.ps1
```

### Opción B: Manual
```bash
# Utils
cd utils && npm install && cd ..

# Backend Services
cd backend/api-gateway && npm install && cd ../..
cd backend/clients && npm install && cd ../..
cd backend/quotes && npm install && cd ../..
cd backend/risk-engine && npm install && cd ../..
cd backend/pricing && npm install && cd ../..
cd backend/notifications && npm install && cd ../..

# Frontend
cd frontend && npm install && cd ..
```

## Paso 2: Iniciar Todos los Servicios

### Opción A: Script Automático (Windows)

**PowerShell:**
```powershell
.\scripts\start-all.ps1
```

**CMD (Batch):**
```cmd
.\scripts\start-all.bat
```

### Opción B: Manual (Terminales Separadas)

Abre 7 terminales y ejecuta en cada una:

**Terminal 1 - API Gateway:**
```bash
cd backend/api-gateway
npm run dev
```

**Terminal 2 - Clients Service:**
```bash
cd backend/clients
npm run dev
```

**Terminal 3 - Quotes Service:**
```bash
cd backend/quotes
npm run dev
```

**Terminal 4 - Risk Engine:**
```bash
cd backend/risk-engine
npm run dev
```

**Terminal 5 - Pricing Service:**
```bash
cd backend/pricing
npm run dev
```

**Terminal 6 - Notifications Service:**
```bash
cd backend/notifications
npm run dev
```

**Terminal 7 - Frontend:**
```bash
cd frontend
npm run dev
```

## Paso 3: Verificar que Todo Funciona

1. **API Gateway**: http://localhost:3000/health
2. **Clients Service**: http://localhost:3001/health
3. **Quotes Service**: http://localhost:3002/health
4. **Risk Engine**: http://localhost:3003/health
5. **Pricing Service**: http://localhost:3004/health
6. **Notifications Service**: http://localhost:3005/health
7. **Frontend**: http://localhost:5173

## Paso 4: Usar la Aplicación

1. Abre el navegador en: http://localhost:5173
2. Registra un cliente
3. Registra una propiedad
4. Solicita una cotización
5. Espera a que se procese (puede tomar unos segundos)

## Solución de Problemas

### Error: "Cannot find module '../../../utils/..."
**Solución**: Asegúrate de estar ejecutando los servicios desde su directorio raíz, no desde src/

### Error: "Port already in use"
**Solución**: Cierra el proceso que está usando el puerto o cambia el puerto en el archivo .env

### Error de conexión a base de datos
**Solución**: Verifica que las tablas estén creadas ejecutando las queries SQL del archivo `utils/database/schema.sql`

### Los servicios no se comunican
**Solución**: Verifica que todos los servicios estén corriendo y que las URLs en los .env sean correctas

