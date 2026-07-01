const express = require('express');
const router = express.Router();
const { dbMiddleware } = require('../db');

function uid() { return require('crypto').randomUUID(); }

// GET /api/inquiries
router.get('/', dbMiddleware, async (req, res) => {
  try {
    const result = await req.db.query('SELECT * FROM inquiries ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/inquiries
router.post('/', dbMiddleware, async (req, res) => {
  const { name, contact, email, amount, notes, status } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const id = uid();
  try {
    const result = await req.db.query(
      'INSERT INTO inquiries (id,name,contact,email,amount,notes,status) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [id, name, contact || '', email || '', amount || '0', notes || '', status || 'pending']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/inquiries/:id
router.put('/:id', dbMiddleware, async (req, res) => {
  const { name, contact, email, amount, notes, status } = req.body;
  try {
    const result = await req.db.query(
      'UPDATE inquiries SET name=$1,contact=$2,email=$3,amount=$4,notes=$5,status=$6 WHERE id=$7 RETURNING *',
      [name, contact || '', email || '', amount || '0', notes || '', status, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });

    // Auto-create client on conversion
    if (status === 'converted') {
      const exists = await req.db.query(
        'SELECT id FROM clients WHERE name=$1 AND phone=$2',
        [name, contact || '']
      );
      if (!exists.rows.length) {
        await req.db.query(
          'INSERT INTO clients (id,name,pan,gstin,phone,email) VALUES ($1,$2,$3,$4,$5,$6)',
          [uid(), name, '', '', contact || '', email || '']
        );
      }
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/inquiries/:id
router.delete('/:id', dbMiddleware, async (req, res) => {
  try {
    await req.db.query('DELETE FROM inquiries WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
