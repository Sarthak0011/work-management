const express = require('express');
const router = express.Router();
const { dbMiddleware } = require('../db');

function uid() { return require('crypto').randomUUID(); }

// GET /api/staff
router.get('/', dbMiddleware, async (req, res) => {
  try {
    const result = await req.db.query('SELECT * FROM staff ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/staff
router.post('/', dbMiddleware, async (req, res) => {
  const { name, role, password, phone } = req.body;
  if (!name || !password) return res.status(400).json({ error: 'Name and password required' });
  const id = uid();
  try {
    const result = await req.db.query(
      'INSERT INTO staff (id, name, role, password, phone) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [id, name, role || '', password, phone || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/staff/:id
router.put('/:id', dbMiddleware, async (req, res) => {
  const { name, role, password, phone } = req.body;
  try {
    const result = await req.db.query(
      'UPDATE staff SET name=$1, role=$2, password=$3, phone=$4 WHERE id=$5 RETURNING *',
      [name, role || '', password, phone || '', req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Staff not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/staff/:id
router.delete('/:id', dbMiddleware, async (req, res) => {
  try {
    await req.db.query('DELETE FROM staff WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
