/**
 * Event Bus para comunicación entre microservicios
 * Implementación simple con EventEmitter (en producción usar RabbitMQ/Kafka)
 */
const EventEmitter = require('events');

class EventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(100);
  }

  /**
   * Publica un evento
   */
  publish(eventType, eventData) {
    const event = {
      id: require('crypto').randomUUID(),
      type: eventType,
      data: eventData,
      timestamp: new Date().toISOString(),
    };
    
    console.log(`📤 Publicando evento: ${eventType}`, { eventId: event.id });
    this.emit(eventType, event);
    this.emit('*', event); // Wildcard para logging
    return event;
  }

  /**
   * Suscribe a un tipo de evento
   */
  subscribe(eventType, handler) {
    console.log(`📥 Suscrito a evento: ${eventType}`);
    this.on(eventType, handler);
  }

  /**
   * Desuscribe de un tipo de evento
   */
  unsubscribe(eventType, handler) {
    this.off(eventType, handler);
  }
}

// Singleton
const eventBus = new EventBus();

module.exports = eventBus;


