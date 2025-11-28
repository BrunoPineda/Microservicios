/**
 * Script de prueba de conexión a base de datos
 * Ejecutar: node test-db.js
 */
const { pool } = require('../../../utils/database/config');

async function testConnection() {
  console.log('🔍 Probando conexión a PostgreSQL...');
  
  try {
    // Test 1: Conexión básica
    console.log('Test 1: Verificando conexión...');
    const result1 = await pool.query('SELECT NOW() as tiempo, version() as version');
    console.log('✅ Conexión OK');
    console.log('   Tiempo del servidor:', result1.rows[0].tiempo);
    console.log('   Versión:', result1.rows[0].version.substring(0, 60));
    
    // Test 2: Verificar tabla clients
    console.log('\nTest 2: Verificando tabla clients...');
    const result2 = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'clients'
      ) as exists
    `);
    
    if (result2.rows[0].exists) {
      console.log('✅ Tabla clients existe');
      
      // Test 3: Contar registros
      const result3 = await pool.query('SELECT COUNT(*) as count FROM clients');
      console.log('   Registros en clients:', result3.rows[0].count);
    } else {
      console.log('❌ Tabla clients NO existe');
      console.log('   Ejecuta: cd utils && npm run migrate');
    }
    
    // Test 4: Insertar cliente de prueba
    console.log('\nTest 3: Intentando insertar cliente de prueba...');
    try {
      const result4 = await pool.query(`
        INSERT INTO clients (dni, nombre, apellido, email, ingresos_mensuales)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, dni, nombre
      `, ['TEST999', 'Test', 'Usuario', 'test@test.com', 5000]);
      
      console.log('✅ Cliente de prueba insertado:', result4.rows[0]);
      
      // Limpiar
      await pool.query('DELETE FROM clients WHERE dni = $1', ['TEST999']);
      console.log('✅ Cliente de prueba eliminado');
    } catch (insertError) {
      if (insertError.code === '23505') {
        console.log('⚠️  Cliente de prueba ya existe (esto es OK)');
      } else {
        throw insertError;
      }
    }
    
    console.log('\n✅ Todos los tests pasaron!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error en la conexión:');
    console.error('   Mensaje:', error.message);
    console.error('   Code:', error.code);
    console.error('   Stack:', error.stack);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

testConnection();

