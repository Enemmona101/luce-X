const express = require('express');
const db = require('../db');
const { computeBaseRate, SOURCE_TRUST_WEIGHTS } = require('../services/valuation');

const router = express.Router();

// GET /api/locations - list all locations with their current computed base rate
router.get('/', (req, res) => {
  const locations = db.prepare('SELECT * FROM locations ORDER BY name').all();
  const withRates = locations.map((location) => {
    const { baseRate, sampleSize, effectiveSampleSize, confidence, allUnverified } = computeBaseRate(location.id);
    return { ...location, baseRatePerSqm: baseRate, sampleSize, effectiveSampleSize, confidence, allUnverified };
  });
  res.json(withRates);
});

// POST /api/locations - create a new location
router.post('/', (req, res) => {
  const { name, city, state } = req.body;
  if (!name || !city || !state) {
    return res.status(400).json({ error: 'name, city and state are required' });
  }
  const result = db
    .prepare('INSERT INTO locations (name, city, state) VALUES (?, ?, ?)')
    .run(name, city, state);
  const location = db.prepare('SELECT * FROM locations WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(location);
});

// GET /api/locations/:id - single location with base rate
router.get('/:id', (req, res) => {
  const location = db.prepare('SELECT * FROM locations WHERE id = ?').get(req.params.id);
  if (!location) return res.status(404).json({ error: 'Location not found' });
  const { baseRate, sampleSize, effectiveSampleSize, confidence, allUnverified } = computeBaseRate(location.id);
  res.json({ ...location, baseRatePerSqm: baseRate, sampleSize, effectiveSampleSize, confidence, allUnverified });
});

// GET /api/locations/:id/comparables - list comparable sales for a location
router.get('/:id/comparables', (req, res) => {
  const sales = db
    .prepare('SELECT * FROM comparable_sales WHERE location_id = ? ORDER BY sale_date DESC')
    .all(req.params.id);
  res.json(sales);
});

// POST /api/locations/:id/comparables - add a comparable sale to a location
router.post('/:id/comparables', (req, res) => {
  const location = db.prepare('SELECT * FROM locations WHERE id = ?').get(req.params.id);
  if (!location) return res.status(404).json({ error: 'Location not found' });

  const {
    sale_price,
    plot_area_sqm,
    sale_date,
    title_type,
    frontage_type,
    infrastructure_level,
    land_use,
    source,
    source_type,
  } = req.body;

  if (!sale_price || !plot_area_sqm || !sale_date) {
    return res.status(400).json({ error: 'sale_price, plot_area_sqm and sale_date are required' });
  }

  const resolvedSourceType = source_type || 'agent_submitted';
  if (!Object.prototype.hasOwnProperty.call(SOURCE_TRUST_WEIGHTS, resolvedSourceType)) {
    return res.status(400).json({
      error: `source_type must be one of: ${Object.keys(SOURCE_TRUST_WEIGHTS).join(', ')}`,
    });
  }

  const result = db
    .prepare(
      `INSERT INTO comparable_sales
        (location_id, sale_price, plot_area_sqm, sale_date, title_type, frontage_type, infrastructure_level, land_use, source, source_type)
       VALUES (@location_id, @sale_price, @plot_area_sqm, @sale_date, @title_type, @frontage_type, @infrastructure_level, @land_use, @source, @source_type)`
    )
    .run({
      location_id: location.id,
      sale_price,
      plot_area_sqm,
      sale_date,
      title_type: title_type || 'deed_of_assignment',
      frontage_type: frontage_type || 'interior',
      infrastructure_level: infrastructure_level || 'basic',
      land_use: land_use || 'residential',
      source: source || null,
      source_type: resolvedSourceType,
    });

  const sale = db.prepare('SELECT * FROM comparable_sales WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(sale);
});

module.exports = router;
