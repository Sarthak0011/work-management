const express = require('express');
const router = express.Router();
const { dbMiddleware } = require('../db');

function uid() { return require('crypto').randomUUID(); }

// GET /api/tasks
router.get('/', dbMiddleware, async (req, res) => {
  try {
    const tasksResult = await req.db.query(`
      SELECT t.*,
        (SELECT COUNT(*) FROM task_queries tq WHERE tq.task_id = t.id)::int AS query_count
      FROM tasks t
      ORDER BY t.due_date ASC NULLS LAST
    `);
    const tasks = tasksResult.rows;

    for (const task of tasks) {
      const qRes = await req.db.query(
        'SELECT * FROM task_queries WHERE task_id=$1 ORDER BY timestamp ASC',
        [task.id]
      );
      task.queries = qRes.rows;

      const uRes = await req.db.query(
        'SELECT user_id, is_unread FROM task_unread WHERE task_id=$1',
        [task.id]
      );
      task.unread = {};
      uRes.rows.forEach(r => { task.unread[r.user_id] = r.is_unread; });
    }

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/tasks
router.post('/', dbMiddleware, async (req, res) => {
  const { title, clientId, type, assignedTo, dueDate, status } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const id = uid();
  try {
    const result = await req.db.query(
      `INSERT INTO tasks (id, title, client_id, type, assigned_to, due_date, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [id, title, clientId || null, type || 'GST', assignedTo || '', dueDate || null, status || 'not-started']
    );
    res.status(201).json({ ...result.rows[0], queries: [], unread: {}, query_count: 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/tasks/:id
router.put('/:id', dbMiddleware, async (req, res) => {
  const { title, clientId, type, assignedTo, dueDate, status, isAdmin } = req.body;
  try {
    let result;
    if (isAdmin) {
      result = await req.db.query(
        `UPDATE tasks SET title=$1,client_id=$2,type=$3,assigned_to=$4,due_date=$5,status=$6,updated_at=NOW()
         WHERE id=$7 RETURNING *`,
        [title, clientId || null, type, assignedTo || '', dueDate || null, status, req.params.id]
      );
    } else {
      result = await req.db.query(
        `UPDATE tasks SET status=$1,updated_at=NOW() WHERE id=$2 RETURNING *`,
        [status, req.params.id]
      );
    }
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/tasks/:id/queries
router.post('/:id/queries', dbMiddleware, async (req, res) => {
  const { text, senderId, senderRole, assignedTo } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Text required' });
  try {
    const result = await req.db.query(
      'INSERT INTO task_queries (task_id, sender_id, text) VALUES ($1,$2,$3) RETURNING *',
      [req.params.id, senderId, text.trim()]
    );

    // Set unread for the other party
    let recipientId = null;
    if (senderRole === 'admin') {
      if (assignedTo && assignedTo !== 'admin') recipientId = assignedTo;
    } else {
      recipientId = 'admin';
    }
    if (recipientId) {
      await req.db.query(
        `INSERT INTO task_unread (task_id, user_id, is_unread) VALUES ($1,$2,true)
         ON CONFLICT (task_id, user_id) DO UPDATE SET is_unread=true`,
        [req.params.id, recipientId]
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/tasks/:id/read
router.put('/:id/read', dbMiddleware, async (req, res) => {
  const { userId } = req.body;
  try {
    await req.db.query(
      `INSERT INTO task_unread (task_id, user_id, is_unread) VALUES ($1,$2,false)
       ON CONFLICT (task_id, user_id) DO UPDATE SET is_unread=false`,
      [req.params.id, userId]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', dbMiddleware, async (req, res) => {
  try {
    await req.db.query('DELETE FROM tasks WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
