# 🔍 Test Directo - Diagnóstico del Problema

## El problema: Timeout en las peticiones

El error "timeout of 10000ms exceeded" indica que la petición no está llegando al servidor o está tardando demasiado.

## Pasos para diagnosticar:

### 1. Verifica que los servicios estén corriendo

Abre estas URLs en tu navegador:
- http://localhost:3000/health (debe responder: `{"status":"ok","service":"api-gateway"}`)
- http://localhost:3001/health (debe responder: `{"status":"ok","service":"clients"}`)

### 2. Verifica la conexión a la base de datos

El problema más probable es que el Clients Service no puede conectarse a la base de datos PostgreSQL.

**Solución:**
1. Verifica que la cadena de conexión en `utils/database/config.js` sea correcta
2. Verifica que las tablas estén creadas ejecutando el contenido de `utils/database/schema.sql`
3. Prueba la conexión manualmente

### 3. Revisa los logs de los servicios

En las ventanas de consola de los servicios, deberías ver:
- **API Gateway**: `[API Gateway] Proxying to Clients: POST /clients`
- **Clients Service**: `[Clients Service] POST /clients recibido`

Si no ves estos mensajes, el problema está en la comunicación entre servicios.

### 4. Prueba directa sin proxy

Prueba hacer una petición directa al Clients Service (saltando el API Gateway):

```javascript
// En la consola del navegador (F12)
fetch('http://localhost:3001/clients', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    dni: '12345678',
    nombre: 'Test',
    apellido: 'User',
    email: 'test@test.com',
    ingresos_mensuales: 5000
  })
}).then(r => r.json()).then(console.log).catch(console.error)
```

### 5. Verifica CORS

Si la petición directa funciona pero la del frontend no, el problema es CORS.

**Solución:** Ya está configurado CORS en ambos servicios, pero verifica que esté habilitado.

## Solución Rápida

1. **Reinicia todos los servicios:**
   - Cierra todas las ventanas de consola
   - Ejecuta `start.bat` nuevamente

2. **Recarga el frontend:**
   - Presiona Ctrl+Shift+R para recargar sin caché
   - O cierra y vuelve a abrir el navegador

3. **Verifica la consola del navegador:**
   - F12 → Console
   - Busca errores en rojo
   - Los nuevos logs deberían mostrar "Enviando datos:" y "Respuesta recibida:"

## Si el problema persiste

El problema más probable es la conexión a la base de datos. Verifica:
1. Que la base de datos Neon esté accesible
2. Que las tablas estén creadas
3. Que la cadena de conexión sea correcta

