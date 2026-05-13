// routes/users.js — Endpoints para la tabla users
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const { generateToken, verifyToken } = require('../middleware/auth');

// GET /api/users
router.get('/', async (req, res) => {
  try {
    // Nunca exponemos la contraseña
    const result = await pool.query(
      'SELECT id, name, email, phone, created_at FROM users ORDER BY id'
    );
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, created_at FROM users WHERE id=$1',
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users — Registro
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    // En producción: hashear la contraseña con bcrypt antes de guardar
    const result = await pool.query(
      'INSERT INTO users (name, email, phone, password) VALUES ($1,$2,$3,$4) RETURNING id, name, email, phone, created_at',
      [name, email, phone, password]
    );
    const user = result.rows[0];
    const token = generateToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/login — Login simple (sin JWT por ahora)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query(
      'SELECT id, name, email, phone FROM users WHERE email=$1 AND password=$2',
      [email, password]
    );
    if (!result.rows.length) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    const user = result.rows[0];
    const token = generateToken(user);
    res.json({ user, token, message: 'Login exitoso' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id — Actualizar perfil
router.put('/:id', verifyToken, async (req, res) => {
  // Verificar que el usuario que actualiza es el mismo del token
  if (req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: 'No tienes permiso para actualizar este perfil' });
  }
  try {
    const { name, email, phone } = req.body;
    const result = await pool.query(
      'UPDATE users SET name=$1, email=$2, phone=$3 WHERE id=$4 RETURNING id, name, email, phone',
      [name, email, phone, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/:id
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    res.json({ message: `Usuario ${req.params.id} eliminado` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
