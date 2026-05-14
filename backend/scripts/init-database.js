#!/usr/bin/env node
// scripts/init-database.js — Script para inicializar la base de datos manualmente

require('dotenv').config();
const initDb = require('../config/initDb');

console.log('🚀 Inicializando base de datos...\n');

initDb().then(() => {
  console.log('\n✅ Base de datos inicializada correctamente');
  process.exit(0);
}).catch(err => {
  console.error('\n❌ Error al inicializar la base de datos:', err);
  process.exit(1);
});
