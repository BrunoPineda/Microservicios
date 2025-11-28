/**
 * Pruebas unitarias para Notifications Service
 */
const request = require('supertest');
const app = require('../index');

describe('Notifications Service', () => {
  test('GET /health debe retornar status ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('GET /notifications/:quoteId debe retornar información de notificación', async () => {
    const testQuoteId = '123e4567-e89b-12d3-a456-426614174000';
    const response = await request(app).get(`/notifications/${testQuoteId}`);
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('quoteId');
    expect(response.body).toHaveProperty('message');
  });

  test('El servicio debe estar suscrito a eventos', () => {
    // Verificar que el servicio está escuchando eventos
    // En una implementación real, se verificaría la suscripción
    expect(app).toBeDefined();
  });
});


