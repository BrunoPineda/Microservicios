/**
 * Tipos de eventos del sistema
 * Eventos de dominio para comunicación entre microservicios
 */

const EventTypes = {
  // Eventos de Cliente
  CLIENT_CREATED: 'client.created',
  CLIENT_UPDATED: 'client.updated',
  CLIENT_PROPERTY_REGISTERED: 'client.property.registered',
  
  // Eventos de Cotización
  QUOTE_REQUESTED: 'quote.requested',
  QUOTE_RISK_EVALUATION_STARTED: 'quote.risk.evaluation.started',
  QUOTE_RISK_EVALUATED: 'quote.risk.evaluated',
  QUOTE_PRICING_STARTED: 'quote.pricing.started',
  QUOTE_PRICED: 'quote.priced',
  QUOTE_COMPLETED: 'quote.completed',
  QUOTE_REJECTED: 'quote.rejected',
  
  // Eventos de Saga
  SAGA_STARTED: 'saga.started',
  SAGA_STEP_COMPLETED: 'saga.step.completed',
  SAGA_STEP_FAILED: 'saga.step.failed',
  SAGA_COMPLETED: 'saga.completed',
  SAGA_COMPENSATED: 'saga.compensated',
  
  // Eventos de Notificación
  NOTIFICATION_SENT: 'notification.sent',
  NOTIFICATION_FAILED: 'notification.failed',
};

module.exports = EventTypes;


