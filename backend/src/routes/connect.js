const express = require('express');
const router = express.Router();
const { dbMiddleware, getPool } = require('../db');
const { initDB } = require('../initDB');

// POST /api/connect — test DB connection with given credentials and init schema
router.post('/', async (req, res) => {
  const { dbUser, dbPass } = req.body;
  if (!dbUser) return res.status(400).json({ error: 'dbUser is required' });

  try {
    const pool = getPool(dbUser, dbPass || '');
    // Test connectivity
    await pool.query('SELECT 1');
    // Init schema (idempotent)
    await initDB(dbUser, dbPass || '');

    // Return admin + staff list for the app login step
    const adminRes = await pool.query('SELECT name FROM admin_profile LIMIT 1');
    const staffRes = await pool.query('SELECT id, name FROM staff ORDER BY name');

    res.json({
      success: true,
      admin: adminRes.rows[0] || { name: 'Admin' },
      staff: staffRes.rows,
    });
  } catch (err) {
    console.error('Connect error:', err.message);
    res.status(401).json({ error: 'Connection failed: ' + err.message });
  }
});

// POST /api/connect/login — verify app-level user (admin or staff) password
router.post('/login', dbMiddleware, async (req, res) => {
  const { userId, password } = req.body;
  try {
    if (userId === 'admin') {
      const result = await req.db.query('SELECT name, password FROM admin_profile LIMIT 1');
      const admin = result.rows[0];
      if (!admin || password !== admin.password) {
        return res.status(401).json({ error: 'Incorrect password' });
      }
      return res.json({ id: 'admin', name: admin.name, role: 'admin' });
    } else {
      const result = await req.db.query('SELECT * FROM staff WHERE id = $1', [userId]);
      const staff = result.rows[0];
      if (!staff || password !== staff.password) {
        return res.status(401).json({ error: 'Incorrect password' });
      }
      return res.json({ id: staff.id, name: staff.name, role: 'staff' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
