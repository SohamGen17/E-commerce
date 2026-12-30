# MiniShop — Challenge FS-04: Mini E-Commerce Application

A simple full-stack e-commerce platform built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MySQL**.

## Requirements Covered

1. Display products with images and prices (`/` Shop page)
2. Create product categories (`Admin > Categories` & MySQL `categories` table)
3. Product search and filtering (keyword search, category filter, max price, sort order)
4. Add products to a shopping cart (persisted in `localStorage`)
5. Update product quantities (`-` / `+`, number input, and remove item)
6. Calculate total amount (item totals, subtotal, grand total)
7. Checkout page (`/checkout` with customer shipping form & order confirmation)
8. Store customer orders in MySQL (`orders` & `order_items` tables with transactions)
9. Admin product management dashboard (`/admin` for products, categories, and orders)

## Project Structure

```
d:\E-commerce\
├── client/                  # React + Vite frontend
│   ├── public/images/       # Built-in offline SVG product images
│   └── src/
│       ├── api.js
│       ├── context/CartContext.jsx
│       ├── components/
│       └── pages/
└── server/                  # Node.js + Express + MySQL backend
    ├── config/
    │   ├── db.js
    │   ├── initDb.js
    │   └── schema.sql
    ├── controllers/
    ├── middleware/
    ├── routes/
    ├── .env.example
    └── server.js
```

## Setup & Run Instructions

### 1. Configure MySQL
Make sure MySQL Server 8.0 is running, then edit `server/.env` and set your MySQL password:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mini_ecommerce
```

### 2. Initialize the database
```powershell
cd d:\E-commerce\server
npm.cmd install
npm.cmd run db:init
```
(You can also run `server/config/schema.sql` directly in MySQL Workbench.)

### 3. Start the backend server
```powershell
cd d:\E-commerce\server
npm.cmd run dev
```
Backend runs at `http://localhost:5000`.

### 4. Start the frontend app
In a second terminal:
```powershell
cd d:\E-commerce\client
npm.cmd install
npm.cmd run dev
```
Frontend runs at `http://localhost:5173`.
