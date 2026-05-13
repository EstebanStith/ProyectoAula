// routes/reviews.js — Endpoints para la tabla reviews
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/reviews?product_id=X — Reseñas de un producto
router.get('/', async (req, res) => {
  try {
    const { product_id } = req.query;
    const params = [];
    let query = `
      SELECT r.id, r.rating, r.comment, r.created_at,
             u.name AS "user"
      FROM reviews r
      JOIN users u ON r.user_id = u.id
    `;
    if (product_id) {
      params.push(product_id);
      query += ` WHERE r.product_id = $1`;
    }
    query += ` ORDER BY r.created_at DESC`;

    const result = await pool.query(query, params);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reviews — Crear reseña
router.post('/', async (req, res) => {
  try {
    const { user_id, product_id, rating, comment } = req.body;
    const result = await pool.query(
      'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1,$2,$3,$4) RETURNING *',
      [user_id, product_id, rating, comment]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/reviews/:id — Editar reseña
router.put('/:id', async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const result = await pool.query(
      'UPDATE reviews SET rating=$1, comment=$2 WHERE id=$3 RETURNING *',
      [rating, comment, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'No encontrada' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM reviews WHERE id=$1', [req.params.id]);
    res.json({ message: `Reseña ${req.params.id} eliminada` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
