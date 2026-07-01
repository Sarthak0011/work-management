const express = require('express');
const router = express.Router();
const { dbMiddleware } = require('../db');

// GET /api/admin
router.get('/', dbMiddleware, async (req, res) => {
  try {
    const result = await req.db.query('SELECT id, name, email, password FROM admin_profile LIMIT 1');
    res.json(result.rows[0] || {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/admin
router.put('/', dbMiddleware, async (req, res) => {
  const { name, password, email } = req.body;
  try {
    const result = await req.db.query(
      'UPDATE admin_profile SET name=$1, password=$2, email=$3 WHERE id=(SELECT MIN(id) FROM admin_profile) RETURNING id, name, email, password',
      [name, password, email || '']
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
