function errorHandler(err, req, res, next) {
  console.error('Server error:', err.message);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'A record with that value already exists.' });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'Invalid category or product reference.' });
  }

  if (err.code === 'ER_BAD_DB_ERROR') {
    return res.status(500).json({ error: 'Database not found. Run "npm run db:init" inside server/ first.' });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(500).json({ error: 'Cannot connect to MySQL. Check server/.env and confirm MySQL is running.' });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
}

module.exports = errorHandler;
