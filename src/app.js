const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/computers', require('./routes/computers'));
app.use('/api/sessions', require('./routes/sessions'));

// Health check
app.get('/', (req, res) => res.json({ status: 'ok' }));

module.exports = app;
