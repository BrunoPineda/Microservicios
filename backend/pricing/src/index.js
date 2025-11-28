/**
 * Pricing Service - Microservicio de cálculo de tasas y cuotas
 * Bounded Context: Pricing y cálculo financiero
 * Implementa lógica de cálculo de TCEA y cuotas
 */
const express = require('express');
const cors = require('cors');
const eventBus = require('../../../utils/events/eventBus');
const EventTypes = require('../../../utils/events/eventTypes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3004;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'pricing' });
});

// Calcular pricing
app.post('/calculate', async (req, res) => {
  try {
    const { montoSolicitado, plazoAnos, riskScore } = req.body;

    if (!montoSolicitado || !plazoAnos || riskScore === undefined) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    // Calcular tasa de interés basada en riesgo
    const tasaInteres = calculateInterestRate(riskScore);
    
    // Calcular TCEA (Tasa de Costo Efectivo Anual)
    const tcea = calculateTCEA(tasaInteres);
    
    // Calcular cuota mensual
    const cuotaMensual = calculateMonthlyPayment(montoSolicitado, tasaInteres, plazoAnos);

    const pricing = {
      montoSolicitado,
      plazoAnos,
      tasaInteres: parseFloat(tasaInteres.toFixed(2)),
      tcea: parseFloat(tcea.toFixed(2)),
      cuotaMensual: parseFloat(cuotaMensual.toFixed(2)),
    };

    // Publicar evento
    eventBus.publish(EventTypes.QUOTE_PRICED, pricing);

    res.json(pricing);
  } catch (error) {
    console.error('Error calculando pricing:', error);
    res.status(500).json({ error: 'Error al calcular pricing' });
  }
});

/**
 * Calcula la tasa de interés basada en el score de riesgo
 */
function calculateInterestRate(riskScore) {
  // Tasa base según score
  if (riskScore >= 750) {
    return 7.5; // Cliente de bajo riesgo
  } else if (riskScore >= 650) {
    return 9.0; // Cliente de riesgo medio
  } else if (riskScore >= 600) {
    return 11.5; // Cliente de riesgo medio-alto
  } else {
    return 14.0; // Cliente de alto riesgo (aunque no debería llegar aquí si está aprobado)
  }
}

/**
 * Calcula la TCEA (Tasa de Costo Efectivo Anual)
 * Incluye tasa de interés + comisiones y seguros
 */
function calculateTCEA(tasaInteres) {
  // TCEA = Tasa interés + comisiones (1.5%) + seguro desgravamen (0.5%)
  const comisiones = 1.5;
  const seguros = 0.5;
  return tasaInteres + comisiones + seguros;
}

/**
 * Calcula la cuota mensual usando fórmula de amortización
 * PMT = P * [r(1+r)^n] / [(1+r)^n - 1]
 * donde:
 * P = Principal (monto)
 * r = Tasa mensual (tasa anual / 12 / 100)
 * n = Número de cuotas (plazo en años * 12)
 */
function calculateMonthlyPayment(monto, tasaAnual, plazoAnos) {
  const tasaMensual = tasaAnual / 12 / 100;
  const numCuotas = plazoAnos * 12;
  
  if (tasaMensual === 0) {
    // Si tasa es 0, simplemente dividir el monto
    return monto / numCuotas;
  }

  const factor = Math.pow(1 + tasaMensual, numCuotas);
  const cuota = monto * (tasaMensual * factor) / (factor - 1);
  
  return cuota;
}

app.listen(PORT, () => {
  console.log(`💰 Pricing Service corriendo en puerto ${PORT}`);
});

module.exports = app;


