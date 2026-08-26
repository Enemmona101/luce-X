const express = require('express');
const { valuePlot } = require('../services/valuation');

const router = express.Router();

// POST /api/valuation - value a plot given a location and its characteristics
router.post('/', (req, res) => {
  const {
    locationId,
    plotAreaSqm,
    titleType,
    frontageType,
    infrastructureLevel,
    landUse,
  } = req.body;

  try {
    const result = valuePlot({
      locationId,
      plotAreaSqm,
      titleType,
      frontageType,
      infrastructureLevel,
      landUse,
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
