const pool = require('../config/db');

const VALID_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// POST /api/orders
async function createOrder(req, res, next) {
  const {
    customer_name,
    customer_email,
    customer_phone = '',
    shipping_address,
    items,
  } = req.body;

  if (!customer_name?.trim() || !customer_email?.trim() || !shipping_address?.trim()) {
    return res.status(400).json({ error: 'Customer name, email, and shipping address are required.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let totalAmount = 0;
    const verifiedItems = [];

    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
        await connection.rollback();
        return res.status(400).json({ error: 'Each order item must have a valid product and positive quantity.' });
      }

      // Fetch real price & stock from MySQL so totals are always accurate
      const [products] = await connection.query(
        'SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE',
        [productId]
      );

      if (products.length === 0) {
        await connection.rollback();
        return res.status(400).json({ error: `Product ID ${productId} does not exist.` });
      }

      const product = products[0];
      if (product.stock < quantity) {
        await connection.rollback();
        return res.status(400).json({
          error: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
        });
      }

      const unitPrice = Number(product.price);
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      totalAmount += lineTotal;

      verifiedItems.push({
        product_id: product.id,
        product_name: product.name,
        unit_price: unitPrice,
        quantity,
        line_total: lineTotal,
      });

      await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [quantity, product.id]);
    }

    totalAmount = Number(totalAmount.toFixed(2));

    const [orderResult] = await connection.query(
      `INSERT INTO orders (customer_name, customer_email, customer_phone, shipping_address, total_amount)
       VALUES (?, ?, ?, ?, ?)`,
      [
        customer_name.trim(),
        customer_email.trim(),
        customer_phone.trim(),
        shipping_address.trim(),
        totalAmount,
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of verifiedItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.product_name, item.unit_price, item.quantity, item.line_total]
      );
    }

    await connection.commit();

    res.status(201).json({
      id: orderId,
      customer_name: customer_name.trim(),
      customer_email: customer_email.trim(),
      customer_phone: customer_phone.trim(),
      shipping_address: shipping_address.trim(),
      total_amount: totalAmount,
      status: 'Pending',
      items: verifiedItems,
    });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

// GET /api/orders (Admin)
async function getOrders(req, res, next) {
  try {
    const [orders] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC, id DESC');
    const [allItems] = await pool.query('SELECT * FROM order_items ORDER BY id ASC');

    const itemsByOrder = {};
    for (const item of allItems) {
      if (!itemsByOrder[item.order_id]) {
        itemsByOrder[item.order_id] = [];
      }
      itemsByOrder[item.order_id].push(item);
    }

    const result = orders.map((order) => ({
      ...order,
      items: itemsByOrder[order.id] || [],
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/orders/:id/status (Admin)
async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [
      status,
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
};
