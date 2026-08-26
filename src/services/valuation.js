const db = require('../db');

const FACTOR_CATEGORIES = ['title_type', 'frontage_type', 'infrastructure_level', 'land_use'];

const CONFIDENCE_LEVELS = [
  { min: 6, label: 'high', rangePct: 0.10 },
  { min: 3, label: 'medium', rangePct: 0.15 },
  { min: 0, label: 'low', rangePct: 0.20 },
];

function getSetting(key, fallback) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? Number(row.value) : fallback;
}

function getFactor(category, key) {
  if (!key) return 1.0;
  const row = db.prepare('SELECT multiplier FROM adjustment_factors WHERE category = ? AND key = ?').get(category, key);
  return row ? row.multiplier : 1.0;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

function confidenceFor(sampleSize) {
  return CONFIDENCE_LEVELS.find((level) => sampleSize >= level.min);
}

/**
 * Time-adjusts a historical price/m2 to today's value using compound annual appreciation.
 * A sale from 2 years ago at rate r is worth pricePerSqm * (1+r)^2 in today's terms.
 */
function timeAdjust(pricePerSqm, saleDate, annualRate) {
  const saleTime = new Date(saleDate).getTime();
  const now = Date.now();
  const yearsElapsed = Math.max(0, (now - saleTime) / (365.25 * 24 * 60 * 60 * 1000));
  return pricePerSqm * Math.pow(1 + annualRate, yearsElapsed);
}

/**
 * Derives a location's base rate/m2 from its comparable sales: each sale is normalized
 * to a price/m2, time-adjusted to today, then combined with the median (resistant to
 * one-off distressed or inflated outlier sales).
 */
function computeBaseRate(locationId) {
  const sales = db.prepare('SELECT * FROM comparable_sales WHERE location_id = ?').all(locationId);
  const annualRate = getSetting('annual_appreciation_rate', 0.08);

  if (sales.length === 0) {
    return { baseRate: null, sampleSize: 0, confidence: 'none', samples: [] };
  }

  const samples = sales.map((sale) => {
    const rawPricePerSqm = sale.sale_price / sale.plot_area_sqm;
    const adjustedPricePerSqm = timeAdjust(rawPricePerSqm, sale.sale_date, annualRate);
    return {
      saleId: sale.id,
      saleDate: sale.sale_date,
      rawPricePerSqm,
      adjustedPricePerSqm,
    };
  });

  const baseRate = median(samples.map((s) => s.adjustedPricePerSqm));
  const confidence = confidenceFor(sales.length).label;

  return { baseRate, sampleSize: sales.length, confidence, samples };
}

/**
 * Values a specific plot in a location: base rate/m2 from comparables, multiplied by
 * adjustment factors for this plot's title, frontage, infrastructure and land use,
 * then scaled by plot area. Result is returned as a range, not a single number, since
 * a valuation is an opinion of value within a band rather than an exact price.
 */
function valuePlot({ locationId, plotAreaSqm, titleType, frontageType, infrastructureLevel, landUse }) {
  if (!locationId) throw new Error('locationId is required');
  if (!plotAreaSqm || plotAreaSqm <= 0) throw new Error('plotAreaSqm must be a positive number');

  const location = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!location) throw new Error(`Location ${locationId} not found`);

  const { baseRate, sampleSize, confidence, samples } = computeBaseRate(locationId);
  if (baseRate === null) {
    throw new Error(`No comparable sales recorded for location ${locationId} yet`);
  }

  const factorsApplied = {
    title_type: { key: titleType || null, multiplier: getFactor('title_type', titleType) },
    frontage_type: { key: frontageType || null, multiplier: getFactor('frontage_type', frontageType) },
    infrastructure_level: { key: infrastructureLevel || null, multiplier: getFactor('infrastructure_level', infrastructureLevel) },
    land_use: { key: landUse || null, multiplier: getFactor('land_use', landUse) },
  };

  const combinedFactor = FACTOR_CATEGORIES.reduce(
    (acc, category) => acc * factorsApplied[category].multiplier,
    1.0
  );

  const valuePerSqm = baseRate * combinedFactor;
  const totalValue = valuePerSqm * plotAreaSqm;
  const rangePct = confidenceFor(sampleSize).rangePct;

  return {
    location: { id: location.id, name: location.name, city: location.city, state: location.state },
    plotAreaSqm,
    baseRatePerSqm: round2(baseRate),
    factorsApplied,
    combinedFactor: round4(combinedFactor),
    valuePerSqm: round2(valuePerSqm),
    totalValue: round2(totalValue),
    range: {
      low: round2(totalValue * (1 - rangePct)),
      high: round2(totalValue * (1 + rangePct)),
      pct: rangePct,
    },
    confidence,
    sampleSize,
    comparablesUsed: samples.map((s) => ({
      saleId: s.saleId,
      saleDate: s.saleDate,
      rawPricePerSqm: round2(s.rawPricePerSqm),
      adjustedPricePerSqm: round2(s.adjustedPricePerSqm),
    })),
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
function round4(n) {
  return Math.round(n * 10000) / 10000;
}

module.exports = {
  FACTOR_CATEGORIES,
  computeBaseRate,
  valuePlot,
  getFactor,
  getSetting,
};
