/**
 * Notifications Service - Microservicio de notificaciones
 * Bounded Context: Comunicación con clientes
 * Escucha eventos y envía notificaciones
 */
const express = require('express');
const cors = require('cors');
const http = require('http');
const { pool } = require('../../../utils/database/config');
const eventBus = require('../../../utils/events/eventBus');
const EventTypes = require('../../../utils/events/eventTypes');
const { initializeWebSocket, broadcastToAdmins } = require('./websocket');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3005;

// Inicializar WebSocket
initializeWebSocket(server);

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notifications' });
});

// Suscribirse a eventos relevantes
eventBus.subscribe(EventTypes.QUOTE_COMPLETED, async (event) => {
  console.log('📧 Notificación: Cotización completada', event.data);
  await sendNotification(event.data.quoteId, 'COMPLETED', event.data);
  // Broadcast WebSocket a admins
  broadcastToAdmins('quote-completed', event.data);
});

eventBus.subscribe(EventTypes.QUOTE_REJECTED, async (event) => {
  console.log('📧 Notificación: Cotización rechazada', event.data);
  await sendNotification(event.data.quoteId, 'REJECTED', event.data);
  // Broadcast WebSocket a admins
  broadcastToAdmins('quote-rejected', event.data);
});

eventBus.subscribe(EventTypes.CLIENT_CREATED, async (event) => {
  console.log('👤 Nuevo cliente creado:', event.data);
  // Broadcast WebSocket a admins
  broadcastToAdmins('client-created', event.data);
});

/**
 * Envía una notificación (simulado - en producción usar email/SMS)
 */
async function sendNotification(quoteId, type, data) {
  try {
    // Obtener email del cliente desde la cotización
    const quoteResult = await pool.query(
      `SELECT q.*, c.email, c.nombre, c.apellido 
       FROM quotes q 
       JOIN clients c ON q.client_id = c.id 
       WHERE q.id = $1`,
      [quoteId]
    );

    if (quoteResult.rows.length === 0) {
      console.error('Cotización no encontrada para notificación');
      return;
    }

    const quote = quoteResult.rows[0];
    const notification = {
      quoteId,
      clientEmail: quote.email,
      clientName: `${quote.nombre} ${quote.apellido}`,
      type,
      message: type === 'COMPLETED' 
        ? `Su cotización ha sido aprobada. Tasa: ${data.tasaInteres}%, TCEA: ${data.tcea}%, Cuota: $${data.cuotaMensual}`
        : `Su cotización ha sido rechazada. Motivo: ${data.motivo || 'No especificado'}`,
      sentAt: new Date(),
    };

    // En producción, aquí se enviaría el email/SMS
    console.log('📨 Enviando notificación:', notification);

    // Registrar notificación (si hubiera tabla de notificaciones)
    eventBus.publish(EventTypes.NOTIFICATION_SENT, notification);
  } catch (error) {
    console.error('Error enviando notificación:', error);
    eventBus.publish(EventTypes.NOTIFICATION_FAILED, { quoteId, error: error.message });
  }
}

// Endpoint para obtener notificaciones (simulado)
app.get('/notifications/:quoteId', async (req, res) => {
  try {
    const { quoteId } = req.params;
    // En producción, esto consultaría una tabla de notificaciones
    res.json({ 
      quoteId,
      message: 'Notificación enviada (simulado)',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error obteniendo notificaciones:', error);
    res.status(500).json({ error: 'Error al obtener notificaciones' });
  }
});

// Endpoint para obtener todos los clientes (para dashboard)
app.get('/admin/clients', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        COUNT(DISTINCT p.id) as total_properties,
        COUNT(DISTINCT q.id) as total_quotes,
        COUNT(DISTINCT CASE WHEN q.estado = 'COMPLETED' THEN q.id END) as approved_quotes
      FROM clients c
      LEFT JOIN properties p ON p.client_id = c.id
      LEFT JOIN quotes q ON q.client_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

// Endpoint para obtener estadísticas
app.get('/admin/stats', async (req, res) => {
  try {
    const [clients, quotes, properties, approved, rejected] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM clients'),
      pool.query('SELECT COUNT(*) as count FROM quotes'),
      pool.query('SELECT COUNT(*) as count FROM properties'),
      pool.query("SELECT COUNT(*) as count FROM quotes WHERE estado = 'COMPLETED'"),
      pool.query("SELECT COUNT(*) as count FROM quotes WHERE estado = 'REJECTED'"),
    ]);

    const totalQuotes = parseInt(quotes.rows[0].count);
    const approvedCount = parseInt(approved.rows[0].count);
    const rejectedCount = parseInt(rejected.rows[0].count);

    const stats = {
      totalClients: parseInt(clients.rows[0].count),
      totalQuotes: totalQuotes,
      totalProperties: parseInt(properties.rows[0].count),
      approvedQuotes: approvedCount,
      rejectedQuotes: rejectedCount,
      pendingQuotes: totalQuotes - approvedCount - rejectedCount,
    };

    res.json(stats);
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// Endpoint para enviar notificación de crédito aprobado
app.post('/admin/notify-approval', async (req, res) => {
  try {
    const { clientId, quoteId, email, customMessage } = req.body;

    if (!clientId || !quoteId) {
      return res.status(400).json({ error: 'clientId y quoteId son requeridos' });
    }

    // Obtener datos del cliente y cotización
    const [clientResult, quoteResult] = await Promise.all([
      pool.query('SELECT * FROM clients WHERE id = $1', [clientId]),
      pool.query('SELECT * FROM quotes WHERE id = $1', [quoteId]),
    ]);

    if (clientResult.rows.length === 0 || quoteResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente o cotización no encontrado' });
    }

    const client = clientResult.rows[0];
    const quote = quoteResult.rows[0];

    const notificationEmail = email || client.email;
    const message = customMessage || `Su préstamo de S/ ${quote.monto_solicitado} ha sido aprobado. Tasa: ${quote.tasa_interes}%, Cuota: S/ ${quote.cuota_mensual}`;

    // En producción, aquí se enviaría el email real
    console.log('📧 Enviando notificación de aprobación:', {
      to: notificationEmail,
      message,
    });

    // Broadcast a admins
    broadcastToAdmins('notification-sent', {
      clientId,
      quoteId,
      email: notificationEmail,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      message: 'Notificación enviada exitosamente',
      email: notificationEmail,
    });
  } catch (error) {
    console.error('Error enviando notificación:', error);
    res.status(500).json({ error: 'Error al enviar notificación' });
  }
});

server.listen(PORT, () => {
  console.log(`📧 Notifications Service corriendo en puerto ${PORT}`);
  console.log('👂 Escuchando eventos de cotizaciones...');
  console.log('📡 WebSocket Server activo');
});

module.exports = app;


