// routes/cart.js — Endpoints para la tabla cart_items
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/cart — Carrito de un usuario
router.get('/', verifyToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const result = await pool.query(`
      SELECT
        ci.id, ci.quantity,
        p.id AS product_id, p.name, p.price, p.brand, p.stock,
        COALESCE(
          json_agg(DISTINCT pi.url) FILTER (WHERE pi.url IS NOT NULL), '[]'
        ) AS images
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN product_images pi ON pi.product_id = p.id
      WHERE ci.user_id = $1
      GROUP BY ci.id, p.id
      ORDER BY ci.id
    `, [user_id]);

    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/cart — Agregar producto al carrito
router.post('/', verifyToken, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    const user_id = req.user.id;

    // Si ya existe, sumar cantidad
    const existing = await pool.query(
      'SELECT id, quantity FROM cart_items WHERE user_id=$1 AND product_id=$2',
      [user_id, product_id]
    );

    if (existing.rows.length) {
      const newQty = existing.rows[0].quantity + quantity;
      const result = await pool.query(
        'UPDATE cart_items SET quantity=$1 WHERE id=$2 RETURNING *',
        [newQty, existing.rows[0].id]
      );
      return res.json(result.rows[0]);
    }

    const result = await pool.query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1,$2,$3) RETURNING *',
      [user_id, product_id, quantity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/cart/:id — Actualizar cantidad de un item
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const check = await pool.query('SELECT user_id FROM cart_items WHERE id = $1', [req.params.id]);
    if (!check.rows.length || check.rows[0].user_id !== req.user.id) return res.status(403).json({ error: 'No autorizado' });

    const { quantity } = req.body;
    const result = await pool.query(
      'UPDATE cart_items SET quantity=$1 WHERE id=$2 RETURNING *',
      [Math.max(1, quantity), req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Item no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/cart/:id — Eliminar item del carrito
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const check = await pool.query('SELECT user_id FROM cart_items WHERE id = $1', [req.params.id]);
    if (!check.rows.length || check.rows[0].user_id !== req.user.id) return res.status(403).json({ error: 'No autorizado' });

    await pool.query('DELETE FROM cart_items WHERE id=$1', [req.params.id]);
    res.json({ message: `Item ${req.params.id} eliminado del carrito` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/cart/clear — Vaciar carrito completo
router.delete('/clear/all', verifyToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE user_id=$1', [req.user.id]);
    res.json({ message: 'Carrito vaciado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
