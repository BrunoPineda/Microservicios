# 🚀 INICIO RÁPIDO - Sistema de Cotización de Préstamos

## ✅ La base de datos ya está configurada

Si ya ejecutaste las queries SQL, puedes proceder directamente a iniciar los servicios.

## 📦 Paso 1: Instalar Dependencias

Ejecuta en la raíz del proyecto:

```bash
install.bat
```

O manualmente:
```bash
cd utils && npm install
cd ../backend/api-gateway && npm install
cd ../clients && npm install
cd ../quotes && npm install
cd ../risk-engine && npm install
cd ../pricing && npm install
cd ../notifications && npm install
cd ../../frontend && npm install
```

## 🚀 Paso 2: Iniciar Todos los Servicios

Ejecuta en la raíz del proyecto:

```bash
start.bat
```

Esto abrirá 7 ventanas, una para cada servicio:
1. API Gateway (puerto 3000)
2. Clients Service (puerto 3001)
3. Quotes Service (puerto 3002)
4. Risk Engine (puerto 3003)
5. Pricing Service (puerto 3004)
6. Notifications Service (puerto 3005)
7. Frontend (puerto 5173)

## 🌐 Paso 3: Usar la Aplicación

1. Abre tu navegador en: **http://localhost:5173**
2. Sigue el flujo:
   - Registra un cliente
   - Registra una propiedad
   - Solicita una cotización
   - Espera a que se procese (puede tomar unos segundos)

## 🔍 Verificar que Todo Funciona

Abre estas URLs en tu navegador para verificar cada servicio:

- http://localhost:3000/health (API Gateway)
- http://localhost:3001/health (Clients)
- http://localhost:3002/health (Quotes)
- http://localhost:3003/health (Risk Engine)
- http://localhost:3004/health (Pricing)
- http://localhost:3005/health (Notifications)

Todos deberían responder con: `{"status":"ok","service":"..."}`

## ⚠️ Solución de Problemas

### Error: "Cannot find module"
**Solución**: Asegúrate de haber ejecutado `install.bat` primero

### Error: "Port already in use"
**Solución**: Cierra otros programas que usen esos puertos o cambia los puertos en los archivos `.env`

### Los servicios no se comunican
**Solución**: 
1. Verifica que todos los servicios estén corriendo
2. Revisa las ventanas de consola por errores
3. Asegúrate de que la base de datos esté accesible

### Error de conexión a base de datos
**Solución**: Verifica que las tablas estén creadas. Si no, ejecuta el contenido de `utils/database/schema.sql` en tu base de datos.

## 📝 Notas

- Los servicios se ejecutan en ventanas separadas para facilitar el debugging
- Para detener los servicios, cierra las ventanas de consola
- El frontend se actualiza automáticamente cuando haces cambios
- Los logs de cada servicio se muestran en su ventana correspondiente

## 🎯 Próximos Pasos

Una vez que todo esté funcionando:
1. Prueba el flujo completo desde el frontend
2. Revisa los logs en las ventanas de consola
3. Verifica los eventos en la base de datos (tabla `saga_events`)
4. Revisa la documentación en la carpeta `docs/`

