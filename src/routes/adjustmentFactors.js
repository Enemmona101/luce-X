const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/adjustment-factors - list all factors, grouped by category
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM adjustment_factors ORDER BY category, key').all();
  const grouped = rows.reduce((acc, row) => {
    acc[row.category] = acc[row.category] || {};
    acc[row.category][row.key] = row.multiplier;
    return acc;
  }, {});
  res.json(grouped);
});

// PUT /api/adjustment-factors/:category/:key - update (or create) a factor's multiplier
router.put('/:category/:key', (req, res) => {
  const { multiplier } = req.body;
  if (typeof multiplier !== 'number' || multiplier <= 0) {
    return res.status(400).json({ error: 'multiplier must be a positive number' });
  }
  db.prepare(
    `INSERT INTO adjustment_factors (category, key, multiplier) VALUES (?, ?, ?)
     ON CONFLICT(category, key) DO UPDATE SET multiplier = excluded.multiplier`
  ).run(req.params.category, req.params.key, multiplier);
  res.json({ category: req.params.category, key: req.params.key, multiplier });
});

module.exports = router;
