# 🔧 Solución de Problemas - Sistema de Cotización

## Problema: La aplicación se queda en "Registrando..."

### Diagnóstico Rápido

1. **Verifica que los servicios estén corriendo:**

Ejecuta este comando en PowerShell:
```powershell
.\scripts\verificar-servicios.ps1
```

O verifica manualmente abriendo estas URLs en tu navegador:
- http://localhost:3000/health (API Gateway)
- http://localhost:3001/health (Clients Service)

### Soluciones Comunes

#### 1. Los servicios no están corriendo

**Solución:**
- Ejecuta `start.bat` para iniciar todos los servicios
- Verifica que todas las ventanas de consola estén abiertas
- Cada servicio debe mostrar un mensaje como "✅ Service corriendo en puerto XXXX"

#### 2. Error de conexión (CORS o Network)

**Síntomas:**
- Error en la consola del navegador: "Network Error" o "CORS policy"
- La petición aparece en rojo en la pestaña Network

**Solución:**
- Verifica que el API Gateway esté corriendo en puerto 3000
- Abre la consola del navegador (F12) y revisa los errores
- Verifica que la URL en el frontend sea `http://localhost:3000/api`

#### 3. Error de base de datos

**Síntomas:**
- Los servicios están corriendo pero fallan al guardar datos
- Error en la consola del servicio: "Error inesperado en PostgreSQL"

**Solución:**
- Verifica la conexión a la base de datos en `utils/database/config.js`
- Asegúrate de que las tablas estén creadas (ejecuta `utils/database/schema.sql`)
- Verifica que la cadena de conexión sea correcta

#### 4. Timeout de la petición

**Síntomas:**
- La petición tarda mucho y luego falla
- Error: "timeout" o "Request timeout"

**Solución:**
- Verifica que el Clients Service esté respondiendo: http://localhost:3001/health
- Revisa los logs en la ventana de consola del Clients Service
- Aumenta el timeout en el frontend (ya está configurado a 10 segundos)

### Pasos de Diagnóstico Detallado

1. **Abre la consola del navegador (F12 → Console)**
   - Busca errores en rojo
   - Copia cualquier mensaje de error

2. **Revisa la pestaña Network (F12 → Network)**
   - Busca la petición a "clients"
   - Haz clic en ella y revisa:
     - **Status**: Debe ser 200 o 201
     - **Response**: Debe contener los datos del cliente
     - **Payload**: Verifica que los datos estén correctos

3. **Revisa las ventanas de consola de los servicios**
   - API Gateway: Debe mostrar "Proxying to Clients: POST /clients"
   - Clients Service: Debe mostrar "Error creando cliente:" si hay un problema

4. **Verifica los logs**
   - Cada servicio imprime logs en su ventana de consola
   - Busca mensajes de error en rojo

### Comandos Útiles

**Verificar servicios:**
```powershell
.\scripts\verificar-servicios.ps1
```

**Reiniciar todos los servicios:**
1. Cierra todas las ventanas de consola
2. Ejecuta `start.bat` nuevamente

**Verificar conexión a base de datos:**
```bash
cd utils
node -e "const {pool} = require('./database/config'); pool.query('SELECT NOW()').then(r => {console.log('✅ BD OK:', r.rows[0]); process.exit(0)}).catch(e => {console.error('❌ BD Error:', e); process.exit(1)})"
```

### Errores Comunes y Soluciones

| Error | Causa | Solución |
|-------|-------|----------|
| `Network Error` | Servicio no responde | Verifica que el servicio esté corriendo |
| `CORS policy` | Problema de CORS | Verifica que CORS esté habilitado en el API Gateway |
| `Cannot POST /api/clients/clients` | Ruta incorrecta | Verifica la configuración del proxy en API Gateway |
| `ECONNREFUSED` | Puerto no disponible | Verifica que el puerto no esté ocupado por otro proceso |
| `timeout` | Servicio lento o no responde | Aumenta el timeout o verifica que el servicio esté funcionando |

### Contacto y Soporte

Si el problema persiste:
1. Copia los mensajes de error de la consola del navegador
2. Copia los logs de las ventanas de consola de los servicios
3. Verifica que todos los servicios estén corriendo con `verificar-servicios.ps1`

