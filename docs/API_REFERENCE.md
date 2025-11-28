# Referencia de API

## Base URL

- Desarrollo local: `http://localhost:3000/api`
- Producción: `{API_GATEWAY_URL}/api`

## Clients Service

### POST /clients/clients

Registra un nuevo cliente.

**Request Body:**
```json
{
  "dni": "12345678",
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan@example.com",
  "telefono": "999999999",
  "fecha_nacimiento": "1990-01-01",
  "ingresos_mensuales": 5000,
  "deudas_actuales": 1000
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "dni": "12345678",
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan@example.com",
  "ingresos_mensuales": "5000.00",
  "created_at": "2024-01-15T10:00:00Z"
}
```

### GET /clients/clients/:id

Obtiene un cliente por ID.

**Response 200:**
```json
{
  "id": "uuid",
  "dni": "12345678",
  "nombre": "Juan",
  ...
}
```

### POST /clients/clients/:clientId/properties

Registra una propiedad para un cliente.

**Request Body:**
```json
{
  "direccion": "Av. Principal 123",
  "ciudad": "Lima",
  "tipo_propiedad": "casa",
  "valor_avaluo": 200000,
  "area_m2": 150
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "client_id": "uuid",
  "direccion": "Av. Principal 123",
  "valor_avaluo": "200000.00",
  ...
}
```

### GET /clients/clients/:clientId/properties

Obtiene todas las propiedades de un cliente.

**Response 200:**
```json
[
  {
    "id": "uuid",
    "client_id": "uuid",
    "direccion": "Av. Principal 123",
    ...
  }
]
```

## Quotes Service

### POST /quotes/quotes

Solicita una nueva cotización.

**Request Body:**
```json
{
  "client_id": "uuid",
  "property_id": "uuid",
  "monto_solicitado": 200000,
  "plazo_anos": 20
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "client_id": "uuid",
  "monto_solicitado": "200000.00",
  "plazo_anos": 20,
  "estado": "PENDING",
  "sagaId": "uuid"
}
```

### GET /quotes/quotes/:id

Obtiene una cotización por ID.

**Response 200:**
```json
{
  "id": "uuid",
  "client_id": "uuid",
  "monto_solicitado": "200000.00",
  "plazo_anos": 20,
  "estado": "COMPLETED",
  "tasa_interes": "8.50",
  "tcea": "9.20",
  "cuota_mensual": "1500.00",
  "score_riesgo": 750
}
```

### GET /quotes/quotes/client/:clientId

Obtiene todas las cotizaciones de un cliente.

**Response 200:**
```json
[
  {
    "id": "uuid",
    "estado": "COMPLETED",
    ...
  }
]
```

### GET /quotes/quotes/:id/saga

Obtiene los eventos de Saga para una cotización.

**Response 200:**
```json
[
  {
    "id": "uuid",
    "saga_id": "uuid",
    "step_name": "QUOTE_REQUESTED",
    "status": "COMPLETED",
    "created_at": "2024-01-15T10:00:00Z"
  },
  ...
]
```

## Risk Engine Service (Interno)

### POST /api/internal/risk/evaluate

Evalúa el riesgo de un cliente. Solo accesible internamente.

**Request Body:**
```json
{
  "clientId": "uuid",
  "montoSolicitado": 200000,
  "plazoAnos": 20
}
```

**Response 200:**
```json
{
  "clientId": "uuid",
  "score": 750,
  "approved": true,
  "capacidadPago": 4000,
  "motivo": "Aprobado"
}
```

## Pricing Service (Interno)

### POST /api/internal/pricing/calculate

Calcula el pricing de una cotización. Solo accesible internamente.

**Request Body:**
```json
{
  "montoSolicitado": 200000,
  "plazoAnos": 20,
  "riskScore": 750
}
```

**Response 200:**
```json
{
  "montoSolicitado": 200000,
  "plazoAnos": 20,
  "tasaInteres": 8.5,
  "tcea": 9.2,
  "cuotaMensual": 1500.00
}
```

## Health Checks

Todos los servicios exponen un endpoint `/health`:

**GET /health**

**Response 200:**
```json
{
  "status": "ok",
  "service": "service-name"
}
```

## Códigos de Estado HTTP

- `200 OK`: Solicitud exitosa
- `201 Created`: Recurso creado exitosamente
- `400 Bad Request`: Solicitud inválida
- `404 Not Found`: Recurso no encontrado
- `409 Conflict`: Conflicto (ej: cliente ya existe)
- `500 Internal Server Error`: Error del servidor


