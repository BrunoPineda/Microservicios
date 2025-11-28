/**
 * Script para limpiar clientes de prueba
 * Ejecutar: node scripts/limpiar-clientes-prueba.js
 */
const { pool } = require('../utils/database/config');

async function limpiarClientesPrueba() {
  try {
    console.log('🧹 Limpiando clientes de prueba...');
    
    const result = await pool.query(
      `DELETE FROM clients WHERE dni IN ('76455600', 'TEST999') RETURNING id, dni, nombre, apellido`
    );
    
    if (result.rows.length > 0) {
      console.log(`✅ ${result.rows.length} cliente(s) eliminado(s):`);
      result.rows.forEach(c => {
        console.log(`   - ${c.dni}: ${c.nombre} ${c.apellido} (${c.id})`);
      });
    } else {
      console.log('ℹ️  No se encontraron clientes de prueba para eliminar');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error limpiando clientes:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

limpiarClientesPrueba();

