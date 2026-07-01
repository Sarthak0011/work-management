const { Pool } = require('pg');

// Cache pools by "user:password" so we don't recreate for every request
const poolCache = new Map();

function getPool(dbUser, dbPass) {
  const key = `${dbUser}:${dbPass}`;
  if (poolCache.has(key)) return poolCache.get(key);

  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'jsc_ca_workflow',
    user: dbUser,
    password: dbPass,
    max: 10,
    idleTimeoutMillis: 30000,
  });

  pool.on('error', (err) => {
    console.error('Pool error for user', dbUser, err.message);
    // Remove stale pool so it gets recreated
    poolCache.delete(key);
  });

  poolCache.set(key, pool);
  return pool;
}

// Middleware: extract db credentials from headers and attach pool to req
function dbMiddleware(req, res, next) {
  const dbUser = req.headers['x-db-user'];
  const dbPass = req.headers['x-db-pass'] || '';

  if (!dbUser) {
    return res.status(400).json({ error: 'Missing x-db-user header' });
  }

  req.db = getPool(dbUser, dbPass);
  next();
}

module.exports = { getPool, dbMiddleware };
