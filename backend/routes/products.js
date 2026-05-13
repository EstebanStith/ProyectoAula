// routes/products.js — Endpoints para la tabla products
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/products — Todos los productos con imágenes, categoría y features
router.get('/', async (req, res) => {
  try {
    const { category, search, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT
        p.id,
        p.name,
        p.brand,
        p.price,
        p.stock,
        p.description,
        c.name AS category,
        c.id   AS category_id,
        COALESCE(
          json_agg(DISTINCT pi.url) FILTER (WHERE pi.url IS NOT NULL), '[]'
        ) AS images,
        COALESCE(
          json_agg(DISTINCT pf.feature) FILTER (WHERE pf.feature IS NOT NULL), '[]'
        ) AS features
      FROM products p
      LEFT JOIN categories c        ON p.category_id = c.id
      LEFT JOIN product_images pi   ON pi.product_id = p.id
      LEFT JOIN product_features pf ON pf.product_id = p.id
    `;

    const params = [];
    const conditions = [];

    if (category) {
      params.push(category);
      conditions.push(`c.id = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');

    query += ` GROUP BY p.id, c.name, c.id`;
    params.push(limit, offset);
    query += ` ORDER BY p.id LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    res.json({ data: result.rows, total: result.rowCount });
  } catch (err) {
    console.error('Error GET /products:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/featured — Primeros 4 productos (para la home)
router.get('/featured', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id, p.name, p.brand, p.price, p.stock, p.description,
        c.name AS category,
        COALESCE(
          json_agg(DISTINCT pi.url) FILTER (WHERE pi.url IS NOT NULL), '[]'
        ) AS images
      FROM products p
      LEFT JOIN categories c      ON p.category_id = c.id
      LEFT JOIN product_images pi ON pi.product_id = p.id
      GROUP BY p.id, c.name
      ORDER BY p.id
      LIMIT 4
    `);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id — Un producto con variantes, reseñas y relacionados
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Datos base del producto
    const productRes = await pool.query(`
      SELECT
        p.id, p.name, p.brand, p.price, p.stock, p.description,
        c.name AS category, c.id AS category_id,
        COALESCE(
          json_agg(DISTINCT pi.url) FILTER (WHERE pi.url IS NOT NULL), '[]'
        ) AS images,
        COALESCE(
          json_agg(DISTINCT pf.feature) FILTER (WHERE pf.feature IS NOT NULL), '[]'
        ) AS features
      FROM products p
      LEFT JOIN categories c        ON p.category_id = c.id
      LEFT JOIN product_images pi   ON pi.product_id = p.id
      LEFT JOIN product_features pf ON pf.product_id = p.id
      WHERE p.id = $1
      GROUP BY p.id, c.name, c.id
    `, [id]);

    if (!productRes.rows.length) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    // Variantes
    const variantsRes = await pool.query(`
      SELECT v.id, v.name, json_agg(vo.option_value ORDER BY vo.id) AS options
      FROM variants v
      LEFT JOIN variant_options vo ON vo.variant_id = v.id
      WHERE v.product_id = $1
      GROUP BY v.id
    `, [id]);

    // Reseñas
    const reviewsRes = await pool.query(`
      SELECT u.name AS "user", r.rating, r.comment
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = $1
      ORDER BY r.id DESC
    `, [id]);

    // Productos relacionados
    const relatedRes = await pool.query(`
      SELECT related_product_id AS id
      FROM product_relations
      WHERE product_id = $1
    `, [id]);

    const product = productRes.rows[0];
    product.variants = variantsRes.rows;
    product.reviews  = reviewsRes.rows;
    product.related  = relatedRes.rows.map(r => String(r.id));

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products — Crear producto
router.post('/', async (req, res) => {
  try {
    const { name, brand, price, stock, description, category_id } = req.body;
    const result = await pool.query(
      `INSERT INTO products (name, brand, price, stock, description, category_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, brand, price, stock, description, category_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/products/:id — Actualizar producto
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, brand, price, stock, description, category_id } = req.body;
    const result = await pool.query(
      `UPDATE products
       SET name=$1, brand=$2, price=$3, stock=$4, description=$5, category_id=$6
       WHERE id=$7
       RETURNING *`,
      [name, brand, price, stock, description, category_id, id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/products/:id — Eliminar producto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM products WHERE id=$1', [id]);
    res.json({ message: `Producto ${id} eliminado` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
