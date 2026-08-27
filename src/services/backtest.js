const db = require('../db');
const { FACTOR_CATEGORIES, getFactor, getSetting } = require('./valuation');

// Only a real closed transaction counts as ground truth for measuring accuracy against.
// Everything else (asking prices, unverified estimates) is an input to the engine, not
// evidence of what the engine got right or wrong.
const GROUND_TRUTH_SOURCE_TYPES = ['platform_transaction', 'valuer_verified'];

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function combinedFactorFor(sale) {
  return FACTOR_CATEGORIES.reduce((acc, category) => acc * getFactor(category, sale[category]), 1.0);
}

function baselineRateAsOf(priorSales, asOfDate, annualRate) {
  const targetTime = new Date(asOfDate).getTime();
  const values = priorSales.map((sale) => {
    const raw = sale.sale_price / sale.plot_area_sqm;
    const baseline = raw / combinedFactorFor(sale);
    const saleTime = new Date(sale.sale_date).getTime();
    const yearsElapsed = Math.max(0, (targetTime - saleTime) / (365.25 * 24 * 60 * 60 * 1000));
    return baseline * Math.pow(1 + annualRate, yearsElapsed);
  });
  return median(values);
}

/**
 * Measures actual engine accuracy via time-honest leave-one-out backtesting: for every
 * ground-truth sale (a real closed transaction - verified by a valuer, or closed on this
 * platform), predict what the engine would have said using only comparables known
 * *before* that sale's date, then compare the prediction to what the plot actually sold
 * for. This is the only honest way to report an "accuracy" figure for the tool - anything
 * else (a target, a hope, a number picked because it sounds credible) is an assertion,
 * not a measurement, and this file exists so the app never has to make that assertion.
 */
function runBacktest() {
  const annualRate = getSetting('annual_appreciation_rate', 0.08);
  const allSales = db.prepare('SELECT * FROM comparable_sales ORDER BY sale_date ASC').all();

  const byLocation = {};
  for (const sale of allSales) {
    (byLocation[sale.location_id] = byLocation[sale.location_id] || []).push(sale);
  }

  const tests = [];
  for (const [locationId, sales] of Object.entries(byLocation)) {
    for (const sale of sales) {
      if (!GROUND_TRUTH_SOURCE_TYPES.includes(sale.source_type)) continue;

      const priorSales = sales.filter(
        (s) => s.id !== sale.id && new Date(s.sale_date).getTime() < new Date(sale.sale_date).getTime()
      );
      if (priorSales.length === 0) continue;

      const baseline = baselineRateAsOf(priorSales, sale.sale_date, annualRate);
      const predictedPricePerSqm = baseline * combinedFactorFor(sale);
      const actualPricePerSqm = sale.sale_price / sale.plot_area_sqm;
      const absPercentError = Math.abs(predictedPricePerSqm - actualPricePerSqm) / actualPricePerSqm;

      tests.push({
        saleId: sale.id,
        locationId: Number(locationId),
        saleDate: sale.sale_date,
        priorComparablesUsed: priorSales.length,
        predictedPricePerSqm: round2(predictedPricePerSqm),
        actualPricePerSqm: round2(actualPricePerSqm),
        absPercentError: round4(absPercentError),
      });
    }
  }

  if (tests.length === 0) {
    return {
      measurable: false,
      message:
        'No backtest is possible yet. This requires at least two verified sales ' +
        '(source_type platform_transaction or valuer_verified) in the same location, ' +
        'one dated before the other, so the earlier one can be used to predict the later one.',
      testCount: 0,
      tests: [],
    };
  }

  const mape = tests.reduce((sum, t) => sum + t.absPercentError, 0) / tests.length;

  return {
    measurable: true,
    testCount: tests.length,
    meanAbsolutePercentError: round4(mape),
    impliedAccuracyPct: round2(Math.max(0, (1 - mape) * 100)),
    note: 'impliedAccuracyPct = 100% - mean absolute percent error, measured only against real verified sales.',
    tests,
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
function round4(n) {
  return Math.round(n * 10000) / 10000;
}

module.exports = { runBacktest, GROUND_TRUTH_SOURCE_TYPES };
