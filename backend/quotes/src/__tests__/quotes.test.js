/**
 * Pruebas unitarias para Quotes Service
 */
const request = require('supertest');
const app = require('../index');
const { pool } = require('../../../../utils/database/config');
const axios = require('axios');

// Mock de axios para servicios externos
jest.mock('axios');

describe('Quotes Service', () => {
  let testClientId;
  let testQuoteId;

  beforeAll(async () => {
    // Crear cliente de prueba
    const clientResult = await pool.query(
      `INSERT INTO clients (dni, nombre, apellido, email, ingresos_mensuales)
       VALUES ('99999999', 'Test', 'Client', 'test.quote@example.com', 5000)
       RETURNING id`
    );
    testClientId = clientResult.rows[0].id;
  });

  afterAll(async () => {
    // Limpiar
    if (testQuoteId) {
      await pool.query('DELETE FROM saga_events WHERE saga_id IN (SELECT saga_id FROM saga_events WHERE event_data->>\'quoteId\' = $1)', [testQuoteId]);
      await pool.query('DELETE FROM quotes WHERE id = $1', [testQuoteId]);
    }
    if (testClientId) {
      await pool.query('DELETE FROM clients WHERE id = $1', [testClientId]);
    }
    await pool.end();
  });

  test('GET /health debe retornar status ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('POST /quotes debe crear una nueva cotización', async () => {
    // Mock de servicios externos
    axios.post.mockResolvedValueOnce({
      data: { score: 750, approved: true },
    }).mockResolvedValueOnce({
      data: { tasaInteres: 8.5, tcea: 9.2, cuotaMensual: 1500 },
    });

    const response = await request(app)
      .post('/quotes')
      .send({
        client_id: testClientId,
        monto_solicitado: 200000,
        plazo_anos: 20,
      });

    expect(response.status).toBe(201);
    expect(response.body.monto_solicitado).toBe('200000.00');
    testQuoteId = response.body.id;
  });

  test('POST /quotes debe rechazar con campos faltantes', async () => {
    const response = await request(app)
      .post('/quotes')
      .send({ client_id: testClientId });

    expect(response.status).toBe(400);
  });

  test('GET /quotes/:id debe retornar una cotización', async () => {
    if (!testQuoteId) {
      // Crear cotización de prueba
      const createResponse = await request(app)
        .post('/quotes')
        .send({
          client_id: testClientId,
          monto_solicitado: 150000,
          plazo_anos: 15,
        });
      testQuoteId = createResponse.body.id;
    }

    const response = await request(app).get(`/quotes/${testQuoteId}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(testQuoteId);
  });

  test('GET /quotes/client/:clientId debe retornar cotizaciones del cliente', async () => {
    const response = await request(app).get(`/quotes/client/${testClientId}`);
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});


