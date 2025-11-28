/**
 * Risk Engine Service - Microservicio de evaluación de riesgo
 * Bounded Context: Evaluación crediticia
 * Implementa lógica de scoring y aprobación
 */
const express = require('express');
const cors = require('cors');
const { pool } = require('../../../utils/database/config');
const eventBus = require('../../../utils/events/eventBus');
const EventTypes = require('../../../utils/events/eventTypes');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3003;

const CLIENTS_SERVICE_URL = process.env.CLIENTS_SERVICE_URL || 'http://localhost:3001';

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'risk-engine' });
});

// Evaluar riesgo de un cliente
app.post('/evaluate', async (req, res) => {
  try {
    const { clientId, montoSolicitado, plazoAnos } = req.body;

    if (!clientId || !montoSolicitado || !plazoAnos) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    // Obtener datos del cliente
    const clientResult = await pool.query('SELECT * FROM clients WHERE id = $1', [clientId]);
    
    if (clientResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    const client = clientResult.rows[0];

    // Calcular score de riesgo
    const riskScore = calculateRiskScore(client, montoSolicitado, plazoAnos);
    
    // Regla de aprobación: score >= 600 y capacidad de pago positiva
    const capacidadPago = client.ingresos_mensuales - client.deudas_actuales;
    const cuotaEstimada = (montoSolicitado * 0.01) / 12; // Estimación simple
    const capacidadSuficiente = capacidadPago * 0.3 >= cuotaEstimada; // 30% de ingresos disponibles
    
    const approved = riskScore >= 600 && capacidadSuficiente;

    const evaluation = {
      clientId,
      score: riskScore,
      approved,
      capacidadPago,
      motivo: approved ? 'Aprobado' : riskScore < 600 ? 'Score insuficiente' : 'Capacidad de pago insuficiente',
    };

    // Publicar evento
    eventBus.publish(EventTypes.QUOTE_RISK_EVALUATED, evaluation);

    res.json(evaluation);
  } catch (error) {
    console.error('Error evaluando riesgo:', error);
    res.status(500).json({ error: 'Error al evaluar riesgo' });
  }
});

/**
 * Calcula el score de riesgo basado en múltiples factores
 */
function calculateRiskScore(client, montoSolicitado, plazoAnos) {
  let score = 500; // Base

  // Factor: Ingresos mensuales
  if (client.ingresos_mensuales >= 10000) score += 100;
  else if (client.ingresos_mensuales >= 5000) score += 50;
  else if (client.ingresos_mensuales >= 3000) score += 25;

  // Factor: Ratio deuda/ingresos
  const debtToIncomeRatio = client.deudas_actuales / client.ingresos_mensuales;
  if (debtToIncomeRatio < 0.2) score += 100;
  else if (debtToIncomeRatio < 0.4) score += 50;
  else if (debtToIncomeRatio < 0.6) score += 25;
  else score -= 50;

  // Factor: Score crediticio existente (si existe)
  if (client.score_crediticio) {
    if (client.score_crediticio >= 750) score += 100;
    else if (client.score_crediticio >= 650) score += 50;
    else if (client.score_crediticio >= 550) score += 25;
    else score -= 50;
  }

  // Factor: Monto solicitado vs ingresos
  const montoToIngresos = montoSolicitado / (client.ingresos_mensuales * 12);
  if (montoToIngresos < 5) score += 50;
  else if (montoToIngresos < 10) score += 25;
  else score -= 25;

  // Factor: Plazo (plazos más largos = más riesgo)
  if (plazoAnos <= 15) score += 25;
  else if (plazoAnos <= 20) score += 10;
  else score -= 10;

  // Normalizar entre 300 y 850
  return Math.max(300, Math.min(850, score));
}

app.listen(PORT, () => {
  console.log(`⚖️ Risk Engine Service corriendo en puerto ${PORT}`);
});

module.exports = app;


