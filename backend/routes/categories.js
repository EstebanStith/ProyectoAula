// routes/categories.js — Endpoints para la tabla categories
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, image_url AS image FROM categories ORDER BY name'
    );
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/categories/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM categories WHERE id = $1', [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/categories
router.post('/', async (req, res) => {
  try {
    const { name, image } = req.body;
    const result = await pool.query(
      'INSERT INTO categories (name, image_url) VALUES ($1,$2) RETURNING id, name, image_url AS image',
      [name, image]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/categories/:id
router.put('/:id', async (req, res) => {
  try {
    const { name, image } = req.body;
    const result = await pool.query(
      'UPDATE categories SET name=$1, image_url=$2 WHERE id=$3 RETURNING id, name, image_url AS image',
      [name, image, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/categories/:id
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id=$1', [req.params.id]);
    res.json({ message: `Categoría ${req.params.id} eliminada` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
