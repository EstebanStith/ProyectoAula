// config/initDb.js — Inicializa las tablas necesarias en la BD
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function initDb() {
  try {
    const sqlFile = path.join(__dirname, '../init.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Ejecutar el SQL en lotes (separar por ;)
    const statements = sql.split(';').filter(stmt => stmt.trim().length > 0);
    
    for (const statement of statements) {
      try {
        await pool.query(statement);
      } catch (err) {
        // Algunos errores son normales (ej: CREATE TABLE IF NOT EXISTS)
        if (!err.message.includes('already exists')) {
          console.warn('⚠️  SQL warning:', err.message.substring(0, 100));
        }
      }
    }
    
    console.log('✅ Base de datos inicializada correctamente');
  } catch (err) {
    console.error('❌ Error inicializando base de datos:', err.message);
  }
}

module.exports = initDb;
