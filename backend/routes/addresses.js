const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/addresses
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/addresses
router.post('/', verifyToken, async (req, res) => {
  try {
    const { full_name, phone, department, city, address, postal_code, is_default } = req.body;
    
    // Si esta será la predeterminada, quitamos el default de las demás
    if (is_default) {
      await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    }
    
    // Si es la primera, hacerla default automáticamente
    const countRes = await pool.query('SELECT COUNT(*) FROM addresses WHERE user_id = $1', [req.user.id]);
    const isFirst = parseInt(countRes.rows[0].count) === 0;
    const finalDefault = is_default || isFirst;

    const result = await pool.query(
      `INSERT INTO addresses (user_id, full_name, phone, department, city, address, postal_code, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, full_name, phone, department, city, address, postal_code, finalDefault]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error en POST /api/addresses:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/addresses/:id
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { full_name, phone, department, city, address, postal_code, is_default } = req.body;
    
    // Verificar propiedad
    const check = await pool.query('SELECT user_id FROM addresses WHERE id = $1', [req.params.id]);
    if (!check.rows.length || check.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    // Si se marca como predeterminada, quitar el default de las demás
    if (is_default) {
      await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    }

    const result = await pool.query(
      `UPDATE addresses 
       SET full_name=$1, phone=$2, department=$3, city=$4, address=$5, postal_code=$6, is_default=$7, updated_at=CURRENT_TIMESTAMP
       WHERE id=$8 RETURNING *`,
      [full_name, phone, department, city, address, postal_code, is_default, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/addresses/:id
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const check = await pool.query('SELECT user_id FROM addresses WHERE id = $1', [req.params.id]);
    if (!check.rows.length || check.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    await pool.query('DELETE FROM addresses WHERE id = $1', [req.params.id]);
    res.json({ message: 'Dirección eliminada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/addresses/:id/default
router.patch('/:id/default', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const check = await client.query('SELECT user_id FROM addresses WHERE id = $1', [req.params.id]);
    if (!check.rows.length || check.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    await client.query('BEGIN');
    await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    const result = await client.query('UPDATE addresses SET is_default = true WHERE id = $1 RETURNING *', [req.params.id]);
    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
