// server.js — Punto de entrada del backend puntoco
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const initDb  = require('./config/initDb');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Inicializar Base de Datos ───────────────────────────────────────────────
initDb();

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: 'http://localhost:4200',   // Angular dev server
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Ruta raíz de salud (health check) ───────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API puntoco funcionando correctamente',
    version: '1.0.0',
    endpoints: [
      'GET  /api/products',
      'GET  /api/products/featured',
      'GET  /api/products/:id',
      'POST /api/products',
      'PUT  /api/products/:id',
      'DEL  /api/products/:id',
      'GET  /api/categories',
      'GET  /api/categories/:id',
      'POST /api/categories',
      'GET  /api/users',
      'GET  /api/users/:id',
      'POST /api/users',
      'POST /api/users/login',
      'GET  /api/orders?user_id=X',
      'GET  /api/orders/:id',
      'POST /api/orders',
      'PUT  /api/orders/:id',
      'GET  /api/cart?user_id=X',
      'POST /api/cart',
      'PUT  /api/cart/:id',
      'DEL  /api/cart/:id',
      'DEL  /api/cart/clear/:user_id',
      'GET  /api/reviews?product_id=X',
      'POST /api/reviews',
      'PUT  /api/reviews/:id',
      'DEL  /api/reviews/:id',
    ],
  });
});

// ─── Rutas de la API ──────────────────────────────────────────────────────────
app.use('/api/products',   require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/cart',       require('./routes/cart'));
app.use('/api/reviews',    require('./routes/reviews'));
app.use('/api/addresses',  require('./routes/addresses'));

// ─── Manejador de errores global ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// ─── Arrancar servidor ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api\n`);
});
