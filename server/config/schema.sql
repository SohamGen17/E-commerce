-- Create database
CREATE DATABASE IF NOT EXISTS mini_ecommerce;
USE mini_ecommerce;

-- 1. Categories table
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Products table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image_url VARCHAR(500) DEFAULT '/images/placeholder.svg',
  category_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 3. Customer orders table()
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(150) NOT NULL,
  customer_phone VARCHAR(30) DEFAULT '',
  shipping_address TEXT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Order items table (links orders to products)
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT,
  product_name VARCHAR(150) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  line_total DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- Sample categories
INSERT IGNORE INTO categories (name, description) VALUES
  ('Electronics', 'Gadgets, audio gear, and everyday tech'),
  ('Clothing', 'Comfortable casual apparel and outerwear'),
  ('Home & Kitchen', 'Practical items for modern living'),
  ('Accessories', 'Bags, watches, and daily essentials');

-- Sample products (run only if products table is empty via initDb.js, or manually once)
INSERT INTO products (name, description, price, stock, image_url, category_id)
SELECT * FROM (
  SELECT 'Wireless Headphones' AS name, 'Over-ear Bluetooth headphones with 30-hour battery life and clear bass.' AS description, 2499.00 AS price, 25 AS stock, '/images/headphones.svg' AS image_url, (SELECT id FROM categories WHERE name = 'Electronics' LIMIT 1) AS category_id
  UNION ALL
  SELECT 'Smart Fitness Watch', 'Tracks heart rate, steps, sleep, and notifications with a bright display.', 3999.00, 18, '/images/smartwatch.svg', (SELECT id FROM categories WHERE name = 'Electronics' LIMIT 1)
  UNION ALL
  SELECT 'Classic Cotton T-Shirt', 'Soft breathable 100% cotton crewneck tee for everyday wear.', 599.00, 60, '/images/tshirt.svg', (SELECT id FROM categories WHERE name = 'Clothing' LIMIT 1)
  UNION ALL
  SELECT 'Denim Jacket', 'Timeless mid-weight denim jacket with front pockets and button closure.', 2999.00, 15, '/images/jacket.svg', (SELECT id FROM categories WHERE name = 'Clothing' LIMIT 1)
  UNION ALL
  SELECT 'Ceramic Coffee Mug', 'Hand-finished 350ml matte ceramic mug suitable for hot and cold drinks.', 349.00, 50, '/images/mug.svg', (SELECT id FROM categories WHERE name = 'Home & Kitchen' LIMIT 1)
  UNION ALL
  SELECT 'Minimal Desk Lamp', 'LED desk lamp with adjustable arm and warm/cool brightness modes.', 1299.00, 22, '/images/lamp.svg', (SELECT id FROM categories WHERE name = 'Home & Kitchen' LIMIT 1)
  UNION ALL
  SELECT 'Canvas Backpack', 'Durable everyday backpack with padded laptop compartment and side pockets.', 1799.00, 30, '/images/backpack.svg', (SELECT id FROM categories WHERE name = 'Accessories' LIMIT 1)
  UNION ALL
  SELECT 'Sunglasses', 'UV400 protective lightweight frame with polarized dark lenses.', 899.00, 40, '/images/sunglasses.svg', (SELECT id FROM categories WHERE name = 'Accessories' LIMIT 1)
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);
