# Documentación Técnica - Sistema de Cotización de Préstamos Hipotecarios

## 1. Resumen Ejecutivo

### 1.1 Descripción del Sistema

El sistema de cotización de préstamos hipotecarios es una plataforma distribuida basada en microservicios que permite a los clientes registrar su perfil financiero, registrar propiedades y solicitar cotizaciones de préstamos hipotecarios. El sistema evalúa automáticamente el riesgo crediticio, calcula las tasas y cuotas, y genera ofertas personalizadas.

### 1.2 Actores del Sistema

- **Cliente**: Usuario final que solicita préstamos hipotecarios
- **Sistema de Cotización**: Orquesta el proceso de evaluación y pricing
- **Motor de Riesgo**: Evalúa el perfil crediticio
- **Motor de Pricing**: Calcula tasas y cuotas
- **Sistema de Notificaciones**: Comunica resultados al cliente

## 2. Arquitectura General (C4)

### 2.1 Diagrama de Contexto

```
┌─────────────────────────────────────────────────────────────┐
│                        Cliente                               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTP/REST
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                    API Gateway                              │
│                  (Puerto 3000)                              │
└───────┬───────────┬───────────┬───────────┬─────────────────┘
        │           │           │           │
        │           │           │           │
┌───────▼───┐ ┌─────▼────┐ ┌───▼──────┐ ┌─▼──────────────┐
│  Clients  │ │  Quotes  │ │  Risk    │ │  Pricing      │
│  Service  │ │  Service │ │  Engine  │ │  Service      │
│  :3001    │ │  :3002   │ │  :3003   │ │  :3004        │
└───────────┘ └──────────┘ └──────────┘ └───────────────┘
        │           │           │           │
        │           │           │           │
        └───────────┴───────────┴───────────┘
                        │
                        │ Events
                        │
                ┌───────▼────────┐
                │ Notifications  │
                │   Service      │
                │    :3005       │
                └────────────────┘
                        │
                        │
                ┌───────▼────────┐
                │   PostgreSQL   │
                │   (Neon DB)    │
                └────────────────┘
```

### 2.2 Diagrama de Contenedores

El sistema está compuesto por los siguientes contenedores:

1. **API Gateway**: Punto de entrada único, enrutamiento y proxy
2. **Clients Service**: Gestión de clientes y propiedades
3. **Quotes Service**: Gestión del ciclo de vida de cotizaciones
4. **Risk Engine Service**: Evaluación de riesgo crediticio
5. **Pricing Service**: Cálculo de tasas y cuotas
6. **Notifications Service**: Envío de notificaciones
7. **PostgreSQL Database**: Almacenamiento persistente

## 3. Modelo de Dominio (DDD)

### 3.1 Bounded Contexts

#### 3.1.1 Clients Context
**Responsabilidad**: Gestión de perfiles financieros y propiedades

**Agregados**:
- **Client**: Agregado raíz
  - Entidades: Client, Property
  - Value Objects: DNI, Email, Dirección
  - Eventos: ClientCreated, PropertyRegistered

#### 3.1.2 Quotes Context
**Responsabilidad**: Ciclo de vida de cotizaciones

**Agregados**:
- **Quote**: Agregado raíz
  - Estados: PENDING → RISK_EVALUATING → PRICING → COMPLETED/REJECTED
  - Eventos: QuoteRequested, QuoteCompleted, QuoteRejected

#### 3.1.3 Risk Context
**Responsabilidad**: Evaluación crediticia

**Agregados**:
- **RiskEvaluation**: Agregado raíz
  - Value Objects: RiskScore, ApprovalStatus
  - Eventos: RiskEvaluated

#### 3.1.4 Pricing Context
**Responsabilidad**: Cálculo financiero

**Agregados**:
- **Pricing**: Agregado raíz
  - Value Objects: InterestRate, TCEA, MonthlyPayment
  - Eventos: QuotePriced

### 3.2 Agregados Principales

```
Client (Agregado Raíz)
├── id: UUID
├── dni: String
├── nombre: String
├── apellido: String
├── email: String
├── ingresos_mensuales: Decimal
├── deudas_actuales: Decimal
└── properties: Property[]

Quote (Agregado Raíz)
├── id: UUID
├── client_id: UUID
├── property_id: UUID
├── monto_solicitado: Decimal
├── plazo_anos: Integer
├── estado: Enum
├── tasa_interes: Decimal
├── tcea: Decimal
├── cuota_mensual: Decimal
└── score_riesgo: Integer
```

## 4. Patrones Aplicados

### 4.1 Saga Pattern

**Implementación**: Orquestación de transacciones distribuidas en Quotes Service

**Flujo**:
1. QuoteRequested → Inicia Saga
2. RiskEvaluation → Llama a Risk Engine
3. Pricing → Llama a Pricing Service (si aprobado)
4. QuoteCompleted/Rejected → Finaliza Saga

**Compensación**: En caso de fallo, se marca la cotización como rechazada y se registra el error.

### 4.2 Outbox Pattern

**Implementación**: Tabla `outbox_events` para garantizar entrega de eventos

**Proceso**:
1. Evento de dominio se guarda en outbox_events
2. Proceso background publica eventos pendientes
3. Marca como `published = true` después de publicación

### 4.3 CQRS (Command Query Responsibility Segregation)

**Separación**:
- **Commands**: POST /clients, POST /quotes (modifican estado)
- **Queries**: GET /clients/:id, GET /quotes/:id (solo lectura)

### 4.4 Event-Driven Architecture

**Comunicación asíncrona** mediante eventos:
- `client.created`
- `quote.requested`
- `quote.risk.evaluated`
- `quote.priced`
- `quote.completed`

## 5. Flujo de Eventos

### 5.1 Flujo Completo de Cotización

```
1. Cliente registra perfil
   → POST /api/clients/clients
   → Event: client.created

2. Cliente registra propiedad
   → POST /api/clients/clients/:id/properties
   → Event: client.property.registered

3. Cliente solicita cotización
   → POST /api/quotes/quotes
   → Event: quote.requested
   → Saga inicia

4. Evaluación de riesgo
   → Quotes Service → Risk Engine
   → Event: quote.risk.evaluated
   → Si aprobado: continúa
   → Si rechazado: Event: quote.rejected

5. Cálculo de pricing
   → Quotes Service → Pricing Service
   → Event: quote.priced

6. Cotización completada
   → Event: quote.completed
   → Notifications Service envía notificación
   → Event: notification.sent
```

### 5.2 Diagrama de Secuencia

```
Cliente    API Gateway    Quotes    Risk Engine    Pricing    Notifications
   │            │            │            │            │            │
   │──POST──────>│            │            │            │            │
   │            │──POST──────>│            │            │            │
   │            │            │──POST──────>│            │            │
   │            │            │<──Response──│            │            │
   │            │            │──POST────────────────────>│            │
   │            │            │<──Response────────────────│            │
   │            │            │──Event─────────────────────────────────>│
   │<──Response─│<──Response─│            │            │            │
```

## 6. Diseño de APIs y Esquemas de Eventos

### 6.1 OpenAPI - Clients Service

**POST /clients**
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

**Response 201**
```json
{
  "id": "uuid",
  "dni": "12345678",
  "nombre": "Juan",
  ...
}
```

### 6.2 OpenAPI - Quotes Service

**POST /quotes**
```json
{
  "client_id": "uuid",
  "property_id": "uuid",
  "monto_solicitado": 200000,
  "plazo_anos": 20
}
```

**Response 201**
```json
{
  "id": "uuid",
  "client_id": "uuid",
  "monto_solicitado": "200000.00",
  "estado": "PENDING",
  "sagaId": "uuid"
}
```

### 6.3 Esquemas de Eventos

**quote.requested**
```json
{
  "id": "event-uuid",
  "type": "quote.requested",
  "timestamp": "2024-01-15T10:00:00Z",
  "data": {
    "quoteId": "uuid",
    "clientId": "uuid",
    "montoSolicitado": 200000,
    "plazoAnos": 20,
    "sagaId": "uuid"
  }
}
```

**quote.risk.evaluated**
```json
{
  "id": "event-uuid",
  "type": "quote.risk.evaluated",
  "timestamp": "2024-01-15T10:00:05Z",
  "data": {
    "quoteId": "uuid",
    "clientId": "uuid",
    "score": 750,
    "approved": true
  }
}
```

**quote.completed**
```json
{
  "id": "event-uuid",
  "type": "quote.completed",
  "timestamp": "2024-01-15T10:00:10Z",
  "data": {
    "quoteId": "uuid",
    "sagaId": "uuid",
    "tasaInteres": 8.5,
    "tcea": 9.2,
    "cuotaMensual": 1500.00
  }
}
```

## 7. Métricas y Calidad

### 7.1 Cobertura de Pruebas

- **Clients Service**: 5 pruebas unitarias
- **Quotes Service**: 4 pruebas unitarias
- **Risk Engine Service**: 4 pruebas unitarias
- **Pricing Service**: 4 pruebas unitarias
- **Notifications Service**: 2 pruebas unitarias

**Total**: 19 pruebas unitarias

### 7.2 Complejidad y Acoplamiento

- **Bajo acoplamiento**: Servicios se comunican mediante eventos y APIs REST
- **Alta cohesión**: Cada servicio tiene responsabilidad única
- **Separación de concerns**: DDD con bounded contexts claros

## 8. Observabilidad y Resiliencia

### 8.1 Logging

- Logs estructurados en cada servicio
- Timestamps en formato ISO
- Identificadores de correlación (sagaId, quoteId)

### 8.2 Manejo de Errores

- Try-catch en endpoints críticos
- Validación de entrada
- Respuestas HTTP apropiadas (400, 404, 500)
- Rollback en Saga mediante compensación

### 8.3 Health Checks

Cada servicio expone `/health` endpoint para monitoreo.

## 9. Conclusiones

### 9.1 Aprendizajes

- Arquitectura de microservicios permite escalabilidad y mantenibilidad
- Event-driven architecture facilita desacoplamiento
- Saga pattern es efectivo para orquestar transacciones distribuidas
- DDD ayuda a modelar dominios complejos

### 9.2 Mejoras Futuras

- Implementar Outbox pattern persistente con procesamiento background
- Integrar RabbitMQ/Kafka para eventos reales
- Añadir autenticación y autorización
- Implementar circuit breakers para resiliencia
- Añadir métricas con Prometheus
- Implementar tracing distribuido con OpenTelemetry
- Añadir módulo de documentos (KYC)
- Implementar comparador de escenarios


