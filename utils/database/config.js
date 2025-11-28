/**
 * Configuración de conexión a PostgreSQL
 * Base de datos: Neon PostgreSQL
 */
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_d7l5kaoKjeRi@ep-dark-mode-ahwi3g2t-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: {
    rejectUnauthorized: false
  },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000, // Aumentado a 10 segundos
  statement_timeout: 30000, // 30 segundos para queries
  query_timeout: 30000,
});

// Test de conexión
pool.on('connect', () => {
  console.log('✅ Conectado a PostgreSQL (Neon)');
});

pool.on('error', (err) => {
  console.error('❌ Error inesperado en PostgreSQL:', err);
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};


