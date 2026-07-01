const express = require('express');
const router = express.Router();
const { dbMiddleware } = require('../db');

function uid() { return require('crypto').randomUUID(); }

// GET /api/clients
router.get('/', dbMiddleware, async (req, res) => {
  try {
    const result = await req.db.query('SELECT * FROM clients ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clients
router.post('/', dbMiddleware, async (req, res) => {
  const { name, pan, gstin, phone, email } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const id = uid();
  try {
    const result = await req.db.query(
      'INSERT INTO clients (id, name, pan, gstin, phone, email) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [id, name, pan || '', gstin || '', phone || '', email || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clients/bulk
router.post('/bulk', dbMiddleware, async (req, res) => {
  const { clients } = req.body;
  if (!Array.isArray(clients)) return res.status(400).json({ error: 'clients array required' });
  const client = await req.db.connect();
  try {
    await client.query('BEGIN');
    let added = 0;
    for (const c of clients) {
      if (c.name) {
        await client.query(
          'INSERT INTO clients (id, name, pan, gstin, phone, email) VALUES ($1,$2,$3,$4,$5,$6)',
          [uid(), c.name, c.pan || '', c.gstin || '', c.phone || '', c.email || '']
        );
        added++;
      }
    }
    await client.query('COMMIT');
    res.json({ added });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// PUT /api/clients/:id
router.put('/:id', dbMiddleware, async (req, res) => {
  const { name, pan, gstin, phone, email } = req.body;
  try {
    const result = await req.db.query(
      'UPDATE clients SET name=$1,pan=$2,gstin=$3,phone=$4,email=$5 WHERE id=$6 RETURNING *',
      [name, pan || '', gstin || '', phone || '', email || '', req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/clients/:id
router.delete('/:id', dbMiddleware, async (req, res) => {
  try {
    await req.db.query('DELETE FROM clients WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
