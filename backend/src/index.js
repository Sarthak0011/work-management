require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectRouter = require('./routes/connect');
const adminRouter = require('./routes/admin');
const staffRouter = require('./routes/staff');
const clientsRouter = require('./routes/clients');
const tasksRouter = require('./routes/tasks');
const inquiriesRouter = require('./routes/inquiries');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors()); // open for local network access
app.use(express.json());

app.use('/api/connect', connectRouter);
app.use('/api/admin', adminRouter);
app.use('/api/staff', staffRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/inquiries', inquiriesRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`   DB: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'jsc_ca_workflow'}`);
  console.log(`   (DB credentials provided per-request from client)`);
});
