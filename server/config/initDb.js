const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function initDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT) || 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

  let connection;
  try {
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true,
    });

    await connection.query(schemaSql);
    console.log('Database initialized successfully with sample categories and products.');
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
    console.error('Check server/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD) and make sure MySQL is running.');
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
