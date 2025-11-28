/**
 * Pruebas unitarias para Risk Engine Service
 */
const request = require('supertest');
const app = require('../index');
const { pool } = require('../../../../utils/database/config');

describe('Risk Engine Service', () => {
  let testClientId;

  beforeAll(async () => {
    // Crear cliente de prueba
    const clientResult = await pool.query(
      `INSERT INTO clients (dni, nombre, apellido, email, ingresos_mensuales, deudas_actuales, score_crediticio)
       VALUES ('88888888', 'Risk', 'Test', 'risk.test@example.com', 8000, 1000, 700)
       RETURNING id`
    );
    testClientId = clientResult.rows[0].id;
  });

  afterAll(async () => {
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

  test('POST /evaluate debe evaluar riesgo correctamente', async () => {
    const response = await request(app)
      .post('/evaluate')
      .send({
        clientId: testClientId,
        montoSolicitado: 150000,
        plazoAnos: 20,
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('score');
    expect(response.body).toHaveProperty('approved');
    expect(typeof response.body.score).toBe('number');
    expect(typeof response.body.approved).toBe('boolean');
  });

  test('POST /evaluate debe rechazar con campos faltantes', async () => {
    const response = await request(app)
      .post('/evaluate')
      .send({ clientId: testClientId });

    expect(response.status).toBe(400);
  });

  test('POST /evaluate debe retornar error si cliente no existe', async () => {
    const response = await request(app)
      .post('/evaluate')
      .send({
        clientId: '00000000-0000-0000-0000-000000000000',
        montoSolicitado: 100000,
        plazoAnos: 15,
      });

    expect(response.status).toBe(404);
  });

  test('POST /evaluate debe aprobar cliente con buen perfil', async () => {
    // Crear cliente con buen perfil
    const goodClientResult = await pool.query(
      `INSERT INTO clients (dni, nombre, apellido, email, ingresos_mensuales, deudas_actuales, score_crediticio)
       VALUES ('77777777', 'Good', 'Client', 'good@example.com', 12000, 500, 800)
       RETURNING id`
    );
    const goodClientId = goodClientResult.rows[0].id;

    const response = await request(app)
      .post('/evaluate')
      .send({
        clientId: goodClientId,
        montoSolicitado: 200000,
        plazoAnos: 20,
      });

    expect(response.status).toBe(200);
    expect(response.body.approved).toBe(true);
    expect(response.body.score).toBeGreaterThanOrEqual(600);

    // Limpiar
    await pool.query('DELETE FROM clients WHERE id = $1', [goodClientId]);
  });
});


