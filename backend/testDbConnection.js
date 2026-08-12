const pool = require('./src/config/db');

async function testConnection() {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    console.log('✅ Lidhja me MySQL funksionon! Rezultati i testit:', rows[0].result);
  } catch (error) {
    console.error('❌ Lidhja dështoi:', error.message);
  } finally {
    await pool.end();
  }
}

testConnection();