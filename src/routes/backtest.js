const express = require('express');
const { runBacktest } = require('../services/backtest');

const router = express.Router();

// GET /api/backtest - measured accuracy against verified sales only (see services/backtest.js)
router.get('/', (req, res) => {
  res.json(runBacktest());
});

module.exports = router;
