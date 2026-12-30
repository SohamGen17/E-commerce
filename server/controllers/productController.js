const pool = require('../config/db');

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=
async function getProducts(req, res, next) {
  try {
    const { search, category, minPrice, maxPrice, sort } = req.query;

    let sql = `
      SELECT p.id, p.name, p.description, p.price, p.stock, p.image_url,
             p.category_id, c.name AS category_name, p.created_at
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1 = 1
    `;
    const params = [];

    if (search && search.trim()) {
      sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const keyword = `%${search.trim()}%`;
      params.push(keyword, keyword);
    }

    if (category && category !== 'all') {
      sql += ' AND p.category_id = ?';
      params.push(Number(category));
    }

    if (minPrice !== undefined && minPrice !== '') {
      sql += ' AND p.price >= ?';
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      sql += ' AND p.price <= ?';
      params.push(Number(maxPrice));
    }

    switch (sort) {
      case 'price_asc':
        sql += ' ORDER BY p.price ASC';
        break;
      case 'price_desc':
        sql += ' ORDER BY p.price DESC';
        break;
      case 'name_asc':
        sql += ' ORDER BY p.name ASC';
        break;
      default:
        sql += ' ORDER BY p.created_at DESC, p.id DESC';
    }

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// GET /api/products/:id
async function getProductById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// POST /api/products (Admin)
async function createProduct(req, res, next) {
  try {
    const name = (req.body.name || '').trim();
    const description = (req.body.description || '').trim();
    const price = Number(req.body.price);
    const stock = req.body.stock === '' || req.body.stock === undefined ? 0 : Number(req.body.stock);
    const imageUrl = (req.body.image_url || '').trim() || '/images/placeholder.svg';
    const categoryId = req.body.category_id ? Number(req.body.category_id) : null;

    if (!name) {
      return res.status(400).json({ error: 'Product name is required.' });
    }
    if (Number.isNaN(price) || price < 0) {
      return res.status(400).json({ error: 'Price must be a valid non-negative number.' });
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ error: 'Stock must be a valid non-negative integer.' });
    }

    const [result] = await pool.query(
      `INSERT INTO products (name, description, price, stock, image_url, category_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description, price, stock, imageUrl, categoryId]
    );

    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// PUT /api/products/:id (Admin)
async function updateProduct(req, res, next) {
  try {
    const name = (req.body.name || '').trim();
    const description = (req.body.description || '').trim();
    const price = Number(req.body.price);
    const stock = req.body.stock === '' || req.body.stock === undefined ? 0 : Number(req.body.stock);
    const imageUrl = (req.body.image_url || '').trim() || '/images/placeholder.svg';
    const categoryId = req.body.category_id ? Number(req.body.category_id) : null;

    if (!name) {
      return res.status(400).json({ error: 'Product name is required.' });
    }
    if (Number.isNaN(price) || price < 0) {
      return res.status(400).json({ error: 'Price must be a valid non-negative number.' });
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ error: 'Stock must be a valid non-negative integer.' });
    }

    const [result] = await pool.query(
      `UPDATE products
       SET name = ?, description = ?, price = ?, stock = ?, image_url = ?, category_id = ?
       WHERE id = ?`,
      [name, description, price, stock, imageUrl, categoryId, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/products/:id (Admin)
async function deleteProduct(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
