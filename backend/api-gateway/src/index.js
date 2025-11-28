/**
 * API Gateway - Punto de entrada único para todos los microservicios
 */
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de servicios
const services = {
  clients: process.env.CLIENTS_SERVICE_URL || 'http://localhost:3001',
  quotes: process.env.QUOTES_SERVICE_URL || 'http://localhost:3002',
  riskEngine: process.env.RISK_ENGINE_SERVICE_URL || 'http://localhost:3003',
  pricing: process.env.PRICING_SERVICE_URL || 'http://localhost:3004',
  notifications: process.env.NOTIFICATIONS_SERVICE_URL || 'http://localhost:3005',
};

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'api-gateway' });
});

// Proxy para Clients Service
const clientsProxy = createProxyMiddleware({
  target: services.clients,
  changeOrigin: true,
  pathRewrite: { '^/api/clients': '' },
  timeout: 30000, // 30 segundos
  proxyTimeout: 30000,
  logLevel: 'debug',
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[API Gateway] Proxying to Clients: ${req.method} ${req.url}`);
    console.log(`[API Gateway] Target: ${services.clients}`);
    console.log(`[API Gateway] Body:`, JSON.stringify(req.body));
    console.log(`[API Gateway] Headers:`, JSON.stringify(req.headers));
  },
  onError: (err, req, res) => {
    console.error('[API Gateway] Error proxying to Clients:', err.message);
    console.error('[API Gateway] Error code:', err.code);
    console.error('[API Gateway] Error stack:', err.stack);
    if (!res.headersSent) {
      res.status(503).json({ 
        error: 'Servicio no disponible', 
        details: err.message,
        target: services.clients
      });
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log(`[API Gateway] Response from Clients: ${proxyRes.statusCode}`);
  },
  onProxyReqWs: (proxyReq, req, socket) => {
    console.log('[API Gateway] WebSocket proxy request');
  },
});

app.use('/api/clients', clientsProxy);

// Proxy para Quotes Service
app.use('/api/quotes', createProxyMiddleware({
  target: services.quotes,
  changeOrigin: true,
  pathRewrite: { '^/api/quotes': '' },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[API Gateway] Proxying to Quotes: ${req.method} ${req.url}`);
  },
}));

// Proxy para Risk Engine (solo interno, no expuesto directamente)
app.use('/api/internal/risk', createProxyMiddleware({
  target: services.riskEngine,
  changeOrigin: true,
  pathRewrite: { '^/api/internal/risk': '' },
}));

// Proxy para Pricing (solo interno)
app.use('/api/internal/pricing', createProxyMiddleware({
  target: services.pricing,
  changeOrigin: true,
  pathRewrite: { '^/api/internal/pricing': '' },
}));

// Proxy para Notifications
app.use('/api/notifications', createProxyMiddleware({
  target: services.notifications,
  changeOrigin: true,
  pathRewrite: { '^/api/notifications': '' },
}));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error en API Gateway:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway corriendo en puerto ${PORT}`);
  console.log(`📡 Servicios configurados:`, services);
});

module.exports = app;


