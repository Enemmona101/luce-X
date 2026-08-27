const db = require('../db');

const FACTOR_CATEGORIES = ['title_type', 'frontage_type', 'infrastructure_level', 'land_use'];

const CONFIDENCE_LEVELS = [
  { min: 6, label: 'high', rangePct: 0.10 },
  { min: 3, label: 'medium', rangePct: 0.15 },
  { min: 0, label: 'low', rangePct: 0.20 },
];

/**
 * How much each comparable's source is trusted, from 0 (pure hearsay) to 1 (a real,
 * confirmed transaction). This is what stops a pile of scraped asking prices or unsourced
 * market commentary from masquerading as strong evidence: it discounts them in the
 * effective sample size AND caps the confidence label they can ever produce, below.
 */
const SOURCE_TRUST_WEIGHTS = {
  platform_transaction: 1.0, // a deal that actually closed on this platform
  valuer_verified: 0.9, // confirmed by a licensed valuer/surveyor
  agent_submitted: 0.6, // agent-reported closed sale, not independently verified
  listing_asking_price: 0.35, // a live "for sale" asking price, not a completed sale
  public_estimate_unverified: 0.15, // blog/aggregator/market-commentary figures with no traceable transaction
};

/** The highest confidence label attainable when the best available source is this trust tier. */
const CONFIDENCE_CEILING_BY_TRUST = [
  { minTrust: 0.9, ceiling: 'high' },
  { minTrust: 0.5, ceiling: 'medium' },
  { minTrust: 0, ceiling: 'low' },
];

const CONFIDENCE_ORDER = ['low', 'medium', 'high'];

function sourceTrust(sourceType) {
  return SOURCE_TRUST_WEIGHTS[sourceType] ?? SOURCE_TRUST_WEIGHTS.agent_submitted;
}

function confidenceCeilingFor(maxTrust) {
  return CONFIDENCE_CEILING_BY_TRUST.find((level) => maxTrust >= level.minTrust).ceiling;
}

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
 * Derives a location's *baseline* rate/m2 (deed_of_assignment, interior, basic
 * infrastructure, residential - the multiplier=1.0 case for every factor) from its
 * comparable sales.
 *
 * Each comparable is first stripped of its own title/frontage/infrastructure/land-use
 * premium or discount (divided by its own combined factor) before being time-adjusted
 * and combined with the median. This mirrors the "adjustment grid" a valuer actually
 * uses in the sales comparison approach: comparables are adjusted to a common baseline
 * so they're apples-to-apples, and valuePlot() then rebuilds the *query's* specific plot
 * by multiplying that baseline back up by the query's own factors. Skipping this step
 * double-counts a comparable's characteristics (e.g. a market rate that already reflects
 * a full-infrastructure C-of-O plot would get that premium applied a second time on top).
 *
 * Confidence is driven by a *trust-weighted* sample size, not a raw count: a scraped
 * asking price or an unsourced "market average" counts for far less than a confirmed
 * transaction, and a confidence label can never rise above what the best source present
 * actually earns - so 50 unverified estimates still can't report "high confidence".
 */
function computeBaseRate(locationId) {
  const sales = db.prepare('SELECT * FROM comparable_sales WHERE location_id = ?').all(locationId);
  const annualRate = getSetting('annual_appreciation_rate', 0.08);

  if (sales.length === 0) {
    return { baseRate: null, sampleSize: 0, effectiveSampleSize: 0, confidence: 'none', samples: [], allUnverified: false };
  }

  const samples = sales.map((sale) => {
    const rawPricePerSqm = sale.sale_price / sale.plot_area_sqm;
    const ownCombinedFactor = FACTOR_CATEGORIES.reduce(
      (acc, category) => acc * getFactor(category, sale[category]),
      1.0
    );
    const baselinePricePerSqm = rawPricePerSqm / ownCombinedFactor;
    const adjustedPricePerSqm = timeAdjust(baselinePricePerSqm, sale.sale_date, annualRate);
    const trust = sourceTrust(sale.source_type);
    return {
      saleId: sale.id,
      saleDate: sale.sale_date,
      sourceType: sale.source_type,
      trust,
      rawPricePerSqm,
      ownCombinedFactor,
      adjustedPricePerSqm,
    };
  });

  const baseRate = median(samples.map((s) => s.adjustedPricePerSqm));
  const effectiveSampleSize = samples.reduce((sum, s) => sum + s.trust, 0);
  const maxTrust = Math.max(...samples.map((s) => s.trust));

  const sizeLabel = confidenceFor(effectiveSampleSize).label;
  const ceiling = confidenceCeilingFor(maxTrust);
  const confidence = CONFIDENCE_ORDER[Math.min(CONFIDENCE_ORDER.indexOf(sizeLabel), CONFIDENCE_ORDER.indexOf(ceiling))];

  const allUnverified = samples.every((s) => s.trust <= SOURCE_TRUST_WEIGHTS.listing_asking_price);

  return {
    baseRate,
    sampleSize: sales.length,
    effectiveSampleSize: round2(effectiveSampleSize),
    confidence,
    samples,
    allUnverified,
  };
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

  const { baseRate, sampleSize, effectiveSampleSize, confidence, samples, allUnverified } = computeBaseRate(locationId);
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
  const rangePct = confidenceFor(effectiveSampleSize).rangePct;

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
    effectiveSampleSize,
    allUnverified,
    warning: allUnverified
      ? 'Every comparable behind this estimate is an unverified market estimate or asking price, not a confirmed sale. Treat this as a rough starting point only.'
      : null,
    comparablesUsed: samples.map((s) => ({
      saleId: s.saleId,
      saleDate: s.saleDate,
      sourceType: s.sourceType,
      rawPricePerSqm: round2(s.rawPricePerSqm),
      baselineAdjustedPricePerSqm: round2(s.adjustedPricePerSqm),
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
  SOURCE_TRUST_WEIGHTS,
  computeBaseRate,
  valuePlot,
  getFactor,
  getSetting,
};
