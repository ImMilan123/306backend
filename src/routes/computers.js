const router = require('express').Router();
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

// GET /api/computers — list all PCs
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM computers ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/computers/:id/status — update PC status
router.patch('/:id/status', authMiddleware, async (req, res) => {
  const { status } = req.body;

  try {
    const result = await pool.query(
      'UPDATE computers SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Computer not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
