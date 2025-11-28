/**
 * Quotes Service - Microservicio de gestión de cotizaciones
 * Bounded Context: Ciclo de vida de cotizaciones
 * Implementa Saga Pattern para orquestar el flujo
 */
const express = require('express');
const cors = require('cors');
const { pool } = require('../../../utils/database/config');
const eventBus = require('../../../utils/events/eventBus');
const EventTypes = require('../../../utils/events/eventTypes');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002;
const http = require('http');
const server = http.createServer(app);
const { initializeWebSocket, broadcastQuoteUpdate } = require('./websocket');

// Inicializar WebSocket
const io = initializeWebSocket(server);

const RISK_ENGINE_URL = process.env.RISK_ENGINE_SERVICE_URL || 'http://localhost:3003';
const PRICING_URL = process.env.PRICING_SERVICE_URL || 'http://localhost:3004';

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'quotes' });
});

// Solicitar cotización (inicia Saga)
app.post('/quotes', async (req, res) => {
  console.log('[Quotes Service] POST /quotes recibido');
  console.log('[Quotes Service] Body:', JSON.stringify(req.body));
  
  try {
    const { client_id, property_id, monto_solicitado, plazo_anos } = req.body;

    if (!client_id || !monto_solicitado || !plazo_anos) {
      console.log('[Quotes Service] Validación fallida: campos faltantes');
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    console.log('[Quotes Service] Creando cotización inicial...');

    // Crear cotización inicial
    const quoteResult = await pool.query(
      `INSERT INTO quotes (client_id, property_id, monto_solicitado, plazo_anos, estado)
       VALUES ($1, $2, $3, $4, 'PENDING')
       RETURNING *`,
      [client_id, property_id, monto_solicitado, plazo_anos]
    );

    const quote = quoteResult.rows[0];
    const sagaId = require('crypto').randomUUID();
    
    console.log('[Quotes Service] Cotización creada:', quote.id);
    console.log('[Quotes Service] Saga ID:', sagaId);

    // Registrar inicio de Saga
    await pool.query(
      `INSERT INTO saga_events (saga_id, step_name, status, event_data)
       VALUES ($1, 'QUOTE_REQUESTED', 'PENDING', $2)`,
      [sagaId, JSON.stringify({ quoteId: quote.id })]
    );

    // Publicar evento (no bloqueante)
    try {
      eventBus.publish(EventTypes.QUOTE_REQUESTED, {
        quoteId: quote.id,
        clientId: client_id,
        montoSolicitado: monto_solicitado,
        plazoAnos: plazo_anos,
        sagaId,
      });
    } catch (eventError) {
      console.error('[Quotes Service] Error publicando evento:', eventError);
    }

    // Iniciar proceso asíncrono (Saga)
    processQuoteSaga(quote.id, sagaId, client_id, monto_solicitado, plazo_anos)
      .catch(err => console.error('[Quotes Service] Error en Saga:', err));

    console.log('[Quotes Service] Respondiendo con cotización inicial');
    res.status(201).json({ ...quote, sagaId });
  } catch (error) {
    console.error('Error creando cotización:', error);
    res.status(500).json({ error: 'Error al crear cotización' });
  }
});

// Saga Pattern: Orquestación del flujo de cotización
async function processQuoteSaga(quoteId, sagaId, clientId, montoSolicitado, plazoAnos) {
  try {
    // Paso 1: Evaluación de riesgo
    console.log(`[Saga ${sagaId}] Iniciando evaluación de riesgo...`);
    await updateSagaStep(sagaId, 'RISK_EVALUATION', 'PENDING');

    eventBus.publish(EventTypes.QUOTE_RISK_EVALUATION_STARTED, {
      quoteId,
      sagaId,
    });

    const riskResponse = await axios.post(`${RISK_ENGINE_URL}/evaluate`, {
      clientId,
      montoSolicitado,
      plazoAnos,
    });

    const { score, approved } = riskResponse.data;
    await updateSagaStep(sagaId, 'RISK_EVALUATION', 'COMPLETED', { score, approved });

    eventBus.publish(EventTypes.QUOTE_RISK_EVALUATED, {
      quoteId,
      sagaId,
      score,
      approved,
    });

    if (!approved) {
      // Rechazar cotización
      await pool.query(
        `UPDATE quotes SET estado = 'REJECTED', score_riesgo = $1, motivo_rechazo = $2 WHERE id = $3`,
        [score, 'Riesgo crediticio no aprobado', quoteId]
      );
      await updateSagaStep(sagaId, 'SAGA_COMPLETED', 'COMPLETED', { result: 'REJECTED' });
      eventBus.publish(EventTypes.QUOTE_REJECTED, { quoteId, sagaId, motivo: 'Riesgo no aprobado' });
      return;
    }

    // Actualizar cotización con score
    await pool.query(
      `UPDATE quotes SET estado = 'PRICING', score_riesgo = $1 WHERE id = $2`,
      [score, quoteId]
    );

    // Paso 2: Pricing
    console.log(`[Saga ${sagaId}] Iniciando cálculo de pricing...`);
    await updateSagaStep(sagaId, 'PRICING', 'PENDING');

    eventBus.publish(EventTypes.QUOTE_PRICING_STARTED, {
      quoteId,
      sagaId,
    });

    const pricingResponse = await axios.post(`${PRICING_URL}/calculate`, {
      montoSolicitado,
      plazoAnos,
      riskScore: score,
    });

    const { tasaInteres, tcea, cuotaMensual } = pricingResponse.data;
    await updateSagaStep(sagaId, 'PRICING', 'COMPLETED', { tasaInteres, tcea, cuotaMensual });

    eventBus.publish(EventTypes.QUOTE_PRICED, {
      quoteId,
      sagaId,
      tasaInteres,
      tcea,
      cuotaMensual,
    });

    // Actualizar cotización final
    await pool.query(
      `UPDATE quotes SET estado = 'COMPLETED', tasa_interes = $1, tcea = $2, cuota_mensual = $3 WHERE id = $4`,
      [tasaInteres, tcea, cuotaMensual, quoteId]
    );

    await updateSagaStep(sagaId, 'SAGA_COMPLETED', 'COMPLETED', { result: 'COMPLETED' });
    eventBus.publish(EventTypes.QUOTE_COMPLETED, {
      quoteId,
      sagaId,
      tasaInteres,
      tcea,
      cuotaMensual,
    });

    // Broadcast WebSocket
    broadcastQuoteUpdate({
      type: 'QUOTE_COMPLETED',
      quoteId,
      tasaInteres,
      tcea,
      cuotaMensual,
    });

    console.log(`[Saga ${sagaId}] Completada exitosamente`);
  } catch (error) {
    console.error(`[Saga ${sagaId}] Error:`, error);
    await updateSagaStep(sagaId, 'SAGA_FAILED', 'FAILED', { error: error.message });
    await pool.query(`UPDATE quotes SET estado = 'REJECTED', motivo_rechazo = $1 WHERE id = $2`, [
      error.message,
      quoteId,
    ]);
    // Aquí se implementaría compensación si fuera necesario
    eventBus.publish(EventTypes.SAGA_COMPENSATED, { sagaId, quoteId });
  }
}

async function updateSagaStep(sagaId, stepName, status, eventData = null) {
  await pool.query(
    `INSERT INTO saga_events (saga_id, step_name, status, event_data)
     VALUES ($1, $2, $3, $4)`,
    [sagaId, stepName, status, JSON.stringify(eventData)]
  );
}

// Obtener cotización por ID
app.get('/quotes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM quotes WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cotización no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error obteniendo cotización:', error);
    res.status(500).json({ error: 'Error al obtener cotización' });
  }
});

// Obtener cotizaciones de un cliente
app.get('/quotes/client/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    const result = await pool.query(
      `SELECT q.*, 
       p.direccion as property_direccion,
       p.valor_avaluo as property_valor
       FROM quotes q
       LEFT JOIN properties p ON q.property_id = p.id
       WHERE q.client_id = $1 
       ORDER BY q.created_at DESC`, 
      [clientId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo cotizaciones:', error);
    res.status(500).json({ error: 'Error al obtener cotizaciones' });
  }
});

// Obtener eventos de Saga
app.get('/quotes/:id/saga', async (req, res) => {
  try {
    const { id } = req.params;
    // Obtener el saga_id de la cotización (simplificado, en producción usar tabla de relación)
    const result = await pool.query(
      `SELECT * FROM saga_events WHERE saga_id IN (
        SELECT saga_id FROM saga_events WHERE event_data->>'quoteId' = $1
        LIMIT 1
      ) ORDER BY created_at`,
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo eventos de Saga:', error);
    res.status(500).json({ error: 'Error al obtener eventos de Saga' });
  }
});

// Obtener todas las cotizaciones (para administración)
app.get('/quotes', async (req, res) => {
  try {
    const { page = 1, limit = 10, estado = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT q.*, c.nombre, c.apellido, c.email, c.dni
      FROM quotes q
      JOIN clients c ON q.client_id = c.id
    `;
    const params = [];
    
    if (estado) {
      query += ` WHERE q.estado = $1`;
      params.push(estado);
    }
    
    query += ` ORDER BY q.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit), offset);
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo cotizaciones:', error);
    res.status(500).json({ error: 'Error al obtener cotizaciones' });
  }
});

// Obtener estadísticas de cotizaciones
app.get('/quotes/stats', async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_cotizaciones,
        COUNT(CASE WHEN estado = 'COMPLETED' THEN 1 END) as aprobadas,
        COUNT(CASE WHEN estado = 'REJECTED' THEN 1 END) as rechazadas,
        COUNT(CASE WHEN estado = 'PENDING' THEN 1 END) as pendientes,
        AVG(monto_solicitado) as promedio_monto,
        SUM(monto_solicitado) as total_monto,
        AVG(tasa_interes) as promedio_tasa,
        AVG(score_riesgo) as promedio_score
      FROM quotes
    `);
    
    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

server.listen(PORT, () => {
  console.log(`💼 Quotes Service corriendo en puerto ${PORT}`);
  console.log(`🔌 WebSocket habilitado`);
});

module.exports = app;


