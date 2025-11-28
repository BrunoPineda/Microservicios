/**
 * Pruebas unitarias para Clients Service
 */
const request = require('supertest');
const app = require('../index');
const { pool } = require('../../../../utils/database/config');

// Nota: Requiere instalar supertest: npm install --save-dev supertest

describe('Clients Service', () => {
  let testClientId;

  beforeAll(async () => {
    // Limpiar datos de prueba
    await pool.query("DELETE FROM properties WHERE client_id IN (SELECT id FROM clients WHERE email LIKE '%test%')");
    await pool.query("DELETE FROM clients WHERE email LIKE '%test%'");
  });

  afterAll(async () => {
    // Limpiar después de las pruebas
    if (testClientId) {
      await pool.query('DELETE FROM properties WHERE client_id = $1', [testClientId]);
      await pool.query('DELETE FROM clients WHERE id = $1', [testClientId]);
    }
    await pool.end();
  });

  test('GET /health debe retornar status ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('POST /clients debe crear un nuevo cliente', async () => {
    const clientData = {
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Pérez',
      email: 'juan.test@example.com',
      telefono: '999999999',
      fecha_nacimiento: '1990-01-01',
      ingresos_mensuales: 5000,
      deudas_actuales: 1000,
    };

    const response = await request(app)
      .post('/clients')
      .send(clientData);

    expect(response.status).toBe(201);
    expect(response.body.dni).toBe(clientData.dni);
    expect(response.body.email).toBe(clientData.email);
    testClientId = response.body.id;
  });

  test('POST /clients debe rechazar cliente con campos faltantes', async () => {
    const response = await request(app)
      .post('/clients')
      .send({ dni: '12345679' }); // Faltan campos requeridos

    expect(response.status).toBe(400);
  });

  test('GET /clients/:id debe retornar un cliente existente', async () => {
    if (!testClientId) {
      // Crear cliente de prueba si no existe
      const createResponse = await request(app)
        .post('/clients')
        .send({
          dni: '12345680',
          nombre: 'Test',
          apellido: 'User',
          email: 'test2@example.com',
          ingresos_mensuales: 3000,
        });
      testClientId = createResponse.body.id;
    }

    const response = await request(app).get(`/clients/${testClientId}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(testClientId);
  });

  test('POST /clients/:clientId/properties debe registrar una propiedad', async () => {
    if (!testClientId) {
      const createResponse = await request(app)
        .post('/clients')
        .send({
          dni: '12345681',
          nombre: 'Test',
          apellido: 'User',
          email: 'test3@example.com',
          ingresos_mensuales: 3000,
        });
      testClientId = createResponse.body.id;
    }

    const propertyData = {
      direccion: 'Av. Principal 123',
      ciudad: 'Lima',
      tipo_propiedad: 'casa',
      valor_avaluo: 200000,
      area_m2: 150,
    };

    const response = await request(app)
      .post(`/clients/${testClientId}/properties`)
      .send(propertyData);

    expect(response.status).toBe(201);
    expect(response.body.direccion).toBe(propertyData.direccion);
  });
});

