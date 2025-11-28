/**
 * Clients Service - Microservicio de gestión de clientes
 * Bounded Context: Gestión de perfiles financieros y propiedades
 */
const express = require('express');
const cors = require('cors');
const { pool } = require('../../../utils/database/config');
const eventBus = require('../../../utils/events/eventBus');
const EventTypes = require('../../../utils/events/eventTypes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const http = require('http');
const server = http.createServer(app);
const { initializeWebSocket, broadcastClientUpdate } = require('./websocket');

// Inicializar WebSocket
const io = initializeWebSocket(server);

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'clients' });
});

// Endpoint de prueba con datos de ejemplo
app.post('/clients/test', async (req, res) => {
  console.log('[Clients Service] POST /clients/test - Endpoint de prueba');
  
  const datosEjemplo = {
    dni: '76455600',
    nombre: 'Bruno',
    apellido: 'Pineda',
    email: 'Brunoreto27@gmail.com',
    telefono: '972282310',
    fecha_nacimiento: '2025-11-25',
    ingresos_mensuales: 10000,
    deudas_actuales: 0,
  };

  try {
    console.log('[Clients Service] Intentando crear cliente de prueba...');
    
    // Verificar conexión a BD primero
    await pool.query('SELECT NOW()');
    console.log('[Clients Service] Conexión a BD OK');

    // Verificar si el cliente ya existe
    const existing = await pool.query('SELECT * FROM clients WHERE dni = $1', [datosEjemplo.dni]);
    
    if (existing.rows.length > 0) {
      console.log('[Clients Service] Cliente ya existe, devolviendo existente');
      return res.status(200).json({
        success: true,
        message: 'Cliente ya existe (usando datos existentes)',
        client: existing.rows[0],
        alreadyExists: true
      });
    }

    const result = await pool.query(
      `INSERT INTO clients (dni, nombre, apellido, email, telefono, fecha_nacimiento, ingresos_mensuales, deudas_actuales)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        datosEjemplo.dni,
        datosEjemplo.nombre,
        datosEjemplo.apellido,
        datosEjemplo.email,
        datosEjemplo.telefono,
        datosEjemplo.fecha_nacimiento,
        datosEjemplo.ingresos_mensuales,
        datosEjemplo.deudas_actuales
      ]
    );

    const client = result.rows[0];
    console.log('[Clients Service] Cliente de prueba creado:', client.id);

    // Publicar evento (no bloqueante)
    try {
      const clientCreatedEvent = {
        clientId: client.id,
        dni: client.dni,
        email: client.email,
        nombre: client.nombre,
        apellido: client.apellido,
      };
      
      eventBus.publish(EventTypes.CLIENT_CREATED, clientCreatedEvent);
      
      // El Notifications Service escuchará este evento y hará el broadcast WebSocket
    } catch (eventError) {
      console.error('[Clients Service] Error publicando evento:', eventError);
    }

    res.status(201).json({
      success: true,
      message: 'Cliente de prueba creado exitosamente',
      client: client,
      alreadyExists: false
    });
  } catch (error) {
    console.error('[Clients Service] Error creando cliente de prueba:', error);
    console.error('[Clients Service] Error code:', error.code);
    console.error('[Clients Service] Error message:', error.message);
    
    if (error.code === '23505') { // Unique violation
      // Si el cliente ya existe, devolver el existente
      try {
        const existing = await pool.query('SELECT * FROM clients WHERE dni = $1', [datosEjemplo.dni]);
        return res.status(200).json({
          success: true,
          message: 'Cliente ya existe (datos de ejemplo)',
          client: existing.rows[0],
          alreadyExists: true
        });
      } catch (queryError) {
        return res.status(409).json({ error: 'Cliente ya existe' });
      }
    }
    
    res.status(500).json({ 
      error: 'Error al crear cliente de prueba',
      details: error.message,
      code: error.code
    });
  }
});

// Crear cliente
app.post('/clients', async (req, res) => {
  console.log('[Clients Service] POST /clients recibido');
  console.log('[Clients Service] Body:', JSON.stringify(req.body));
  
  try {
    const { dni, nombre, apellido, email, telefono, fecha_nacimiento, ingresos_mensuales, deudas_actuales } = req.body;
    
    // Validaciones básicas
    if (!dni || !nombre || !apellido || !email || !ingresos_mensuales) {
      console.log('[Clients Service] Validación fallida: campos faltantes');
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    console.log('[Clients Service] Conectando a base de datos...');
    const result = await pool.query(
      `INSERT INTO clients (dni, nombre, apellido, email, telefono, fecha_nacimiento, ingresos_mensuales, deudas_actuales)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [dni, nombre, apellido, email, telefono, fecha_nacimiento, ingresos_mensuales, deudas_actuales || 0]
    );

    console.log('[Clients Service] Cliente creado exitosamente:', result.rows[0].id);
    const client = result.rows[0];

    // Publicar evento (no bloqueante)
    try {
      eventBus.publish(EventTypes.CLIENT_CREATED, {
        clientId: client.id,
        dni: client.dni,
        email: client.email,
      });
    } catch (eventError) {
      console.error('[Clients Service] Error publicando evento:', eventError);
      // No fallar la respuesta por error en evento
    }

    res.status(201).json(client);
  } catch (error) {
    console.error('[Clients Service] Error creando cliente:', error);
    console.error('[Clients Service] Error stack:', error.stack);
    if (error.code === '23505') { // Unique violation
      return res.status(409).json({ error: 'Cliente ya existe' });
    }
    res.status(500).json({ error: 'Error al crear cliente', details: error.message });
  }
});

// Obtener cliente por ID
app.get('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
});

// Registrar propiedad
app.post('/clients/:clientId/properties', async (req, res) => {
  console.log('[Clients Service] POST /clients/:clientId/properties recibido');
  console.log('[Clients Service] ClientId:', req.params.clientId);
  console.log('[Clients Service] Body:', JSON.stringify(req.body));
  
  try {
    const { clientId } = req.params;
    const { direccion, ciudad, tipo_propiedad, valor_avaluo, area_m2 } = req.body;

    if (!direccion || !ciudad || !tipo_propiedad || !valor_avaluo) {
      console.log('[Clients Service] Validación fallida: campos faltantes');
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    console.log('[Clients Service] Verificando que el cliente existe...');
    // Verificar que el cliente existe
    const clientCheck = await pool.query('SELECT id FROM clients WHERE id = $1', [clientId]);
    if (clientCheck.rows.length === 0) {
      console.log('[Clients Service] Cliente no encontrado:', clientId);
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    console.log('[Clients Service] Cliente encontrado, insertando propiedad...');

    // Convertir valores numéricos
    const valorAvaluoNum = parseFloat(valor_avaluo) || 0;
    const areaM2Num = area_m2 ? parseFloat(area_m2) : null;

    const result = await pool.query(
      `INSERT INTO properties (client_id, direccion, ciudad, tipo_propiedad, valor_avaluo, area_m2)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [clientId, direccion, ciudad, tipo_propiedad, valorAvaluoNum, areaM2Num]
    );

    const property = result.rows[0];
    console.log('[Clients Service] Propiedad creada exitosamente:', property.id);

    // Publicar evento (no bloqueante)
    try {
      eventBus.publish(EventTypes.CLIENT_PROPERTY_REGISTERED, {
        clientId,
        propertyId: property.id,
        valorAvaluo: property.valor_avaluo,
      });
    } catch (eventError) {
      console.error('[Clients Service] Error publicando evento:', eventError);
    }

    res.status(201).json(property);
  } catch (error) {
    console.error('[Clients Service] Error registrando propiedad:', error);
    console.error('[Clients Service] Error stack:', error.stack);
    res.status(500).json({ error: 'Error al registrar propiedad', details: error.message });
  }
});

// Obtener propiedades de un cliente
app.get('/clients/:clientId/properties', async (req, res) => {
  try {
    const { clientId } = req.params;
    const result = await pool.query(
      'SELECT * FROM properties WHERE client_id = $1',
      [clientId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo propiedades:', error);
    res.status(500).json({ error: 'Error al obtener propiedades' });
  }
});

// Obtener todos los clientes (para administración)
app.get('/clients', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM clients';
    let countQuery = 'SELECT COUNT(*) as total FROM clients';
    const params = [];
    
    if (search) {
      query += ` WHERE dni ILIKE $1 OR nombre ILIKE $1 OR apellido ILIKE $1 OR email ILIKE $1`;
      countQuery += ` WHERE dni ILIKE $1 OR nombre ILIKE $1 OR apellido ILIKE $1 OR email ILIKE $1`;
      params.push(`%${search}%`);
    }
    
    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit), offset);
    
    const [clientsResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, search ? [params[0]] : [])
    ]);
    
    res.json({
      clients: clientsResult.rows,
      total: parseInt(countResult.rows[0].total),
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

// Obtener estadísticas de clientes
app.get('/clients/stats', async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_clientes,
        COUNT(CASE WHEN score_crediticio >= 700 THEN 1 END) as clientes_premium,
        COUNT(CASE WHEN score_crediticio < 700 AND score_crediticio >= 600 THEN 1 END) as clientes_regular,
        AVG(ingresos_mensuales) as promedio_ingresos,
        SUM(ingresos_mensuales) as total_ingresos
      FROM clients
    `);
    
    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// Enviar notificación de crédito aprobado
app.post('/clients/:clientId/notify-approval', async (req, res) => {
  try {
    const { clientId } = req.params;
    const { email, message } = req.body;
    
    const client = await pool.query('SELECT * FROM clients WHERE id = $1', [clientId]);
    if (client.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    
    const notificationEmail = email || client.rows[0].email;
    const notificationMessage = message || `Estimado/a ${client.rows[0].nombre} ${client.rows[0].apellido}, su crédito ha sido aprobado.`;
    
    // Aquí se enviaría el email (simulado)
    console.log('[Clients Service] Enviando notificación a:', notificationEmail);
    console.log('[Clients Service] Mensaje:', notificationMessage);
    
    // Broadcast WebSocket
    broadcastClientUpdate({
      type: 'NOTIFICATION_SENT',
      clientId,
      email: notificationEmail,
      message: notificationMessage
    });
    
    res.json({
      success: true,
      message: 'Notificación enviada exitosamente',
      email: notificationEmail
    });
  } catch (error) {
    console.error('Error enviando notificación:', error);
    res.status(500).json({ error: 'Error al enviar notificación' });
  }
});

server.listen(PORT, () => {
  console.log(`👥 Clients Service corriendo en puerto ${PORT}`);
  console.log(`🔌 WebSocket habilitado`);
});

module.exports = app;
