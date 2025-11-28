/**
 * Pruebas unitarias para Pricing Service
 */
const request = require('supertest');
const app = require('../index');

describe('Pricing Service', () => {
  test('GET /health debe retornar status ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('POST /calculate debe calcular pricing correctamente', async () => {
    const response = await request(app)
      .post('/calculate')
      .send({
        montoSolicitado: 200000,
        plazoAnos: 20,
        riskScore: 750,
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('tasaInteres');
    expect(response.body).toHaveProperty('tcea');
    expect(response.body).toHaveProperty('cuotaMensual');
    expect(response.body.tcea).toBeGreaterThan(response.body.tasaInteres);
  });

  test('POST /calculate debe rechazar con campos faltantes', async () => {
    const response = await request(app)
      .post('/calculate')
      .send({ montoSolicitado: 100000 });

    expect(response.status).toBe(400);
  });

  test('POST /calculate debe calcular tasa más baja para score alto', async () => {
    const highScoreResponse = await request(app)
      .post('/calculate')
      .send({
        montoSolicitado: 200000,
        plazoAnos: 20,
        riskScore: 800,
      });

    const lowScoreResponse = await request(app)
      .post('/calculate')
      .send({
        montoSolicitado: 200000,
        plazoAnos: 20,
        riskScore: 620,
      });

    expect(highScoreResponse.body.tasaInteres).toBeLessThan(lowScoreResponse.body.tasaInteres);
  });

  test('POST /calculate debe calcular cuota mensual correctamente', async () => {
    const response = await request(app)
      .post('/calculate')
      .send({
        montoSolicitado: 100000,
        plazoAnos: 10,
        riskScore: 700,
      });

    expect(response.status).toBe(200);
    expect(response.body.cuotaMensual).toBeGreaterThan(0);
    // Verificar que la cuota * número de cuotas sea aproximadamente el monto (con intereses)
    const totalPago = response.body.cuotaMensual * 10 * 12;
    expect(totalPago).toBeGreaterThan(100000);
  });
});


