const { getPool, dbMiddleware } = require('./db');

async function initDB(dbUser, dbPass) {
  const pool = getPool(dbUser, dbPass);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_profile (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL DEFAULT 'Admin',
        password VARCHAR(255) NOT NULL DEFAULT 'admin123',
        email VARCHAR(255) DEFAULT ''
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS staff (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(255) DEFAULT '',
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(50) DEFAULT ''
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        pan VARCHAR(20) DEFAULT '',
        gstin VARCHAR(20) DEFAULT '',
        phone VARCHAR(50) DEFAULT '',
        email VARCHAR(255) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        client_id VARCHAR(50) REFERENCES clients(id) ON DELETE SET NULL,
        type VARCHAR(100) DEFAULT '',
        assigned_to VARCHAR(50) DEFAULT '',
        due_date DATE,
        status VARCHAR(50) DEFAULT 'not-started',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS task_queries (
        id SERIAL PRIMARY KEY,
        task_id VARCHAR(50) REFERENCES tasks(id) ON DELETE CASCADE,
        sender_id VARCHAR(50) NOT NULL,
        text TEXT NOT NULL,
        timestamp TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS task_unread (
        task_id VARCHAR(50) REFERENCES tasks(id) ON DELETE CASCADE,
        user_id VARCHAR(50) NOT NULL,
        is_unread BOOLEAN DEFAULT FALSE,
        PRIMARY KEY (task_id, user_id)
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        contact VARCHAR(100) DEFAULT '',
        email VARCHAR(255) DEFAULT '',
        amount VARCHAR(50) DEFAULT '0',
        notes TEXT DEFAULT '',
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Seed admin if not exists
    const adminCheck = await client.query('SELECT id FROM admin_profile LIMIT 1');
    if (adminCheck.rows.length === 0) {
      await client.query(
        "INSERT INTO admin_profile (name, password, email) VALUES ('Admin', 'admin123', '')"
      );
    }

    await client.query('COMMIT');
    console.log('✅ Database schema ready');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { initDB, dbMiddleware };
