# Arquitectura del Sistema

## Visión General

El sistema de cotización de préstamos hipotecarios está diseñado siguiendo los principios de **Arquitectura de Microservicios** y **Domain-Driven Design (DDD)**.

## Principios Arquitectónicos

### 1. Microservicios

Cada servicio es independiente y tiene una responsabilidad única:
- **Clients Service**: Gestión de clientes y propiedades
- **Quotes Service**: Orquestación del proceso de cotización
- **Risk Engine Service**: Evaluación de riesgo crediticio
- **Pricing Service**: Cálculo de tasas y cuotas
- **Notifications Service**: Comunicación con clientes

### 2. Event-Driven Architecture

Los servicios se comunican mediante eventos asíncronos:
- Desacoplamiento entre servicios
- Escalabilidad horizontal
- Resiliencia ante fallos

### 3. API Gateway Pattern

Punto de entrada único que:
- Enruta solicitudes a los servicios apropiados
- Centraliza autenticación (futuro)
- Proporciona un punto único de monitoreo

## Patrones de Diseño Implementados

### Saga Pattern

**Propósito**: Orquestar transacciones distribuidas en el proceso de cotización.

**Implementación**: 
- El Quotes Service actúa como orquestador
- Coordina llamadas a Risk Engine y Pricing
- Maneja compensación en caso de fallos

**Flujo**:
```
QuoteRequested → RiskEvaluation → Pricing → QuoteCompleted
```

### Outbox Pattern

**Propósito**: Garantizar entrega de eventos incluso ante fallos.

**Implementación**:
- Tabla `outbox_events` para almacenar eventos
- Proceso background publica eventos pendientes
- Marca eventos como publicados después de envío

### CQRS (Command Query Responsibility Segregation)

**Separación**:
- **Commands**: Modifican estado (POST, PUT, DELETE)
- **Queries**: Solo lectura (GET)

**Beneficios**:
- Optimización independiente de lecturas y escrituras
- Escalabilidad mejorada

### Repository Pattern

**Implementación**: Cada servicio accede a la base de datos mediante queries directas (en producción, usar repositorios).

## Bounded Contexts (DDD)

### Clients Context

**Responsabilidad**: Gestión de información de clientes y propiedades.

**Agregados**:
- `Client`: Información personal y financiera
- `Property`: Propiedades del cliente

**Eventos**:
- `ClientCreated`
- `PropertyRegistered`

### Quotes Context

**Responsabilidad**: Ciclo de vida de cotizaciones.

**Agregados**:
- `Quote`: Estado y resultado de cotización

**Estados**:
- `PENDING` → `RISK_EVALUATING` → `PRICING` → `COMPLETED` / `REJECTED`

**Eventos**:
- `QuoteRequested`
- `QuoteRiskEvaluationStarted`
- `QuoteRiskEvaluated`
- `QuotePricingStarted`
- `QuotePriced`
- `QuoteCompleted`
- `QuoteRejected`

### Risk Context

**Responsabilidad**: Evaluación crediticia.

**Agregados**:
- `RiskEvaluation`: Score y aprobación

**Eventos**:
- `RiskEvaluated`

### Pricing Context

**Responsabilidad**: Cálculo financiero.

**Agregados**:
- `Pricing`: Tasas y cuotas

**Eventos**:
- `QuotePriced`

## Comunicación entre Servicios

### Síncrona (HTTP/REST)

- API Gateway → Microservicios
- Quotes Service → Risk Engine
- Quotes Service → Pricing Service

### Asíncrona (Eventos)

- Todos los servicios → Event Bus
- Notifications Service escucha eventos de cotización

## Base de Datos

### Esquema Principal

- `clients`: Información de clientes
- `properties`: Propiedades de clientes
- `quotes`: Cotizaciones
- `outbox_events`: Eventos pendientes (Outbox Pattern)
- `saga_events`: Eventos de Saga para trazabilidad

### Estrategia de Datos

- Cada servicio comparte la misma base de datos (simplificado)
- En producción: base de datos por servicio (Database per Service)

## Observabilidad

### Logging

- Logs estructurados en cada servicio
- Timestamps ISO
- Identificadores de correlación (sagaId, quoteId)

### Health Checks

- Endpoint `/health` en cada servicio
- Monitoreo de disponibilidad

### Métricas (Futuro)

- Prometheus para métricas
- Grafana para visualización

## Seguridad

### Autenticación (Futuro)

- JWT tokens
- Validación en API Gateway

### Autorización (Futuro)

- Roles y permisos
- Control de acceso basado en roles (RBAC)

## Escalabilidad

### Horizontal

- Cada servicio puede escalarse independientemente
- Stateless services (sin estado en memoria)

### Vertical

- Optimización de queries
- Caching (futuro)

## Resiliencia

### Manejo de Errores

- Try-catch en endpoints críticos
- Validación de entrada
- Respuestas HTTP apropiadas

### Timeouts

- Timeouts en llamadas HTTP entre servicios
- Circuit breakers (futuro)

### Retry Logic (Futuro)

- Reintentos con backoff exponencial
- Dead Letter Queue (DLQ)

## Despliegue

### Desarrollo

- Servicios ejecutados localmente
- Base de datos compartida (Neon PostgreSQL)

### Producción (Futuro)

- Contenedores Docker
- Orquestación con Kubernetes
- Service mesh (Istio/Linkerd)
- Load balancers

## Mejoras Futuras

1. **Message Broker Real**: RabbitMQ o Kafka para eventos
2. **Outbox Pattern Persistente**: Procesamiento background real
3. **Circuit Breakers**: Para resiliencia
4. **Distributed Tracing**: OpenTelemetry
5. **API Gateway Avanzado**: Kong o AWS API Gateway
6. **Autenticación**: OAuth2/JWT
7. **Caching**: Redis
8. **Database per Service**: Separación completa de datos


