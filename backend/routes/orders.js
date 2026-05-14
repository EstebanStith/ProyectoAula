// routes/orders.js — Endpoints para la tabla orders + order_items
const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/orders — Todas las órdenes con sus items (Estructura específica solicitada)
router.get('/', verifyToken, async (req, res) => {
  try {
    const query = `
      SELECT
        'ORD-' || TO_CHAR(o.created_at, 'YYYY') || '-' || LPAD(o.id::text, 3, '0') AS id,
        o.created_at,
        o.status,
        o.total,
        COALESCE(
          json_agg(json_build_object(
            'product_name', p.name,
            'quantity',     oi.quantity,
            'price',        oi.price
          )) FILTER (WHERE oi.id IS NOT NULL), '[]'
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      LEFT JOIN products p     ON oi.product_id = p.id
      WHERE o.user_id = $1
      GROUP BY o.id, o.created_at, o.status, o.total
      ORDER BY o.created_at DESC
    `;
    const params = [req.user.id];
    const result = await pool.query(query, params);
    
    // Devolvemos el objeto con la propiedad "orders" como se solicitó
    res.json({ orders: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const orderRes = await pool.query(`
      SELECT o.*, u.name AS user_name, u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = $1
    `, [req.params.id]);

    if (!orderRes.rows.length) return res.status(404).json({ error: 'Orden no encontrada' });
    if (orderRes.rows[0].user_id !== req.user.id) return res.status(403).json({ error: 'No autorizado' });

    const itemsRes = await pool.query(`
      SELECT oi.*, p.name AS product_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [req.params.id]);

    const trackingRes = await pool.query(
      'SELECT * FROM tracking_steps WHERE order_id = $1 ORDER BY id',
      [req.params.id]
    );

    const order = orderRes.rows[0];
    order.items         = itemsRes.rows;
    order.tracking_steps = trackingRes.rows;
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders — Crear orden con sus items (transacción)
router.post('/', verifyToken, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { items, total, status = 'pending' } = req.body;
    const user_id = req.user.id;

    // Validar que items sea un array
    if (!Array.isArray(items) || items.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Items debe ser un array no vacío' });
    }

    // Validar que total sea un número válido
    if (!total || isNaN(total)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Total debe ser un número válido' });
    }

    // Crear la orden
    const orderRes = await client.query(
      'INSERT INTO orders (user_id, total, status) VALUES ($1, $2, $3) RETURNING *',
      [user_id, parseFloat(total), status]
    );
    const order = orderRes.rows[0];

    // Insertar items de la orden
    for (const item of items) {
      if (!item.product_id || !item.quantity || !item.price) {
        throw new Error('Cada item debe tener product_id, quantity y price');
      }

      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [order.id, item.product_id, item.quantity, parseFloat(item.price)]
      );

      // Descontar stock
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Agregar primer paso de tracking
    await client.query(
      'INSERT INTO tracking_steps (order_id, step, description) VALUES ($1, $2, $3)',
      [order.id, 'Orden creada', 'Tu orden ha sido creada y está pendiente de confirmación']
    );

    await client.query('COMMIT');
    
    // Devolver la orden con un formato amigable
    res.status(201).json({
      message: 'Orden creada exitosamente',
      order: {
        id: 'ORD-' + order.id,
        orderId: order.id,
        status: order.status,
        total: order.total,
        created_at: order.created_at
      }
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creando orden:', err.message);
    res.status(500).json({ 
      error: err.message || 'Error al crear la orden',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  } finally {
    client.release();
  }
});

// PUT /api/orders/:id — Actualizar estado
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const result = await pool.query(
      'UPDATE orders SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/orders/:id
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM orders WHERE id=$1', [req.params.id]);
    res.json({ message: `Orden ${req.params.id} eliminada` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
