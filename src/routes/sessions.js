const router = require('express').Router();
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

// POST /api/sessions/start — start a session on a PC
router.post('/start', authMiddleware, async (req, res) => {
  const { computer_id } = req.body;

  try {
    // Check if PC exists and is available
    const pc = await pool.query('SELECT * FROM computers WHERE id = $1', [computer_id]);
    if (pc.rows.length === 0) {
      return res.status(404).json({ error: 'Computer not found' });
    }
    if (pc.rows[0].status === 'Occupied') {
      return res.status(400).json({ error: 'Computer is already occupied' });
    }

    // Mark PC as occupied
    await pool.query(
      "UPDATE computers SET status = 'Occupied' WHERE id = $1",
      [computer_id]
    );

    // Create session record
    const result = await pool.query(
      'INSERT INTO sessions (computer_id) VALUES ($1) RETURNING *',
      [computer_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/revenue — daily revenue report (Tagesumsatz)
// Usage: /api/sessions/revenue?date=2026-04-15
// If no date provided, defaults to today
router.get('/revenue', authMiddleware, async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];

    const result = await pool.query(
      `SELECT
         $1::date AS date,
         COUNT(*) FILTER (WHERE ended_at IS NOT NULL) AS completed_sessions,
         COUNT(*) FILTER (WHERE ended_at IS NULL) AS active_sessions,
         COALESCE(SUM(duration_minutes) FILTER (WHERE ended_at IS NOT NULL), 0) AS total_minutes,
         COALESCE(SUM(cost) FILTER (WHERE ended_at IS NOT NULL), 0) AS total_revenue
       FROM sessions
       WHERE started_at::date = $1::date`,
      [date]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions/:id/stop — stop a session
router.post('/:id/stop', authMiddleware, async (req, res) => {
  try {
    const session = await pool.query(
      'SELECT * FROM sessions WHERE id = $1',
      [req.params.id]
    );

    if (session.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const s = session.rows[0];
    if (s.ended_at) {
      return res.status(400).json({ error: 'Session already ended' });
    }

    const now = new Date();
    const minutes = Math.ceil((now - new Date(s.started_at)) / 60000);
    const cost = ((minutes / 60) * s.hourly_rate).toFixed(2);

    // Update session
    const result = await pool.query(
      `UPDATE sessions SET ended_at = $1, duration_minutes = $2, cost = $3
       WHERE id = $4 RETURNING *`,
      [now, minutes, cost, req.params.id]
    );

    // Free up the PC
    await pool.query(
      "UPDATE computers SET status = 'Available' WHERE id = $1",
      [s.computer_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions — list all sessions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, c.name as computer_name
       FROM sessions s
       JOIN computers c ON s.computer_id = c.id
       ORDER BY s.started_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
