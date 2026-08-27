const currency = (n) =>
  '₦' + Number(n).toLocaleString('en-NG', { maximumFractionDigits: 0 });

const SOURCE_LABELS = {
  platform_transaction: 'Platform Transaction',
  valuer_verified: 'Valuer-Verified',
  agent_submitted: 'Agent-Submitted',
  listing_asking_price: 'Asking Price',
  public_estimate_unverified: 'Unverified Estimate',
};
const TRUSTED_SOURCES = new Set(['platform_transaction', 'valuer_verified']);

function sourceTagHtml(sourceType) {
  const label = SOURCE_LABELS[sourceType] || sourceType;
  const cls = TRUSTED_SOURCES.has(sourceType) ? 'trusted' : 'unverified';
  return `<span class="source-tag ${cls}">${label}</span>`;
}

async function loadLocations() {
  const res = await fetch('/api/locations');
  const locations = await res.json();

  for (const selectId of ['locationId', 'compLocationId']) {
    const select = document.getElementById(selectId);
    select.innerHTML = '';
    for (const loc of locations) {
      const option = document.createElement('option');
      option.value = loc.id;
      const rate = loc.baseRatePerSqm ? currency(Math.round(loc.baseRatePerSqm)) + '/m²' : 'no data yet';
      const flag = loc.baseRatePerSqm && loc.allUnverified ? ', unverified' : '';
      option.textContent = `${loc.name}, ${loc.city} (${rate}${flag})`;
      select.appendChild(option);
    }
  }
}

function renderResult(result) {
  document.getElementById('result-card').hidden = false;

  const warningEl = document.getElementById('result-warning');
  warningEl.hidden = !result.warning;
  warningEl.textContent = result.warning ? `⚠ ${result.warning}` : '';

  document.getElementById('result-total').textContent =
    `${currency(result.totalValue)} total (${currency(result.valuePerSqm)}/m²)`;
  document.getElementById('result-range').textContent =
    `Likely range: ${currency(result.range.low)} – ${currency(result.range.high)} (±${Math.round(result.range.pct * 100)}%)`;
  document.getElementById('result-confidence').textContent =
    `Confidence: ${result.confidence} (${result.sampleSize} comparable sale${result.sampleSize === 1 ? '' : 's'}, trust-weighted sample size ${result.effectiveSampleSize})`;

  const breakdown = document.getElementById('result-breakdown');
  breakdown.innerHTML = '';
  const rows = [
    ['Base rate (from comparables)', currency(result.baseRatePerSqm) + '/m²'],
    ['Title factor', `${result.factorsApplied.title_type.key} ×${result.factorsApplied.title_type.multiplier}`],
    ['Frontage factor', `${result.factorsApplied.frontage_type.key} ×${result.factorsApplied.frontage_type.multiplier}`],
    ['Infrastructure factor', `${result.factorsApplied.infrastructure_level.key} ×${result.factorsApplied.infrastructure_level.multiplier}`],
    ['Land use factor', `${result.factorsApplied.land_use.key} ×${result.factorsApplied.land_use.multiplier}`],
    ['Combined factor', `×${result.combinedFactor}`],
  ];
  for (const [label, value] of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${label}</td><td>${value}</td>`;
    breakdown.appendChild(tr);
  }

  const comparablesBody = document.getElementById('result-comparables');
  comparablesBody.innerHTML = '';
  for (const c of result.comparablesUsed) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.saleDate}</td><td>${sourceTagHtml(c.sourceType)}</td><td>${currency(c.rawPricePerSqm)}</td><td>${currency(c.baselineAdjustedPricePerSqm)}</td>`;
    comparablesBody.appendChild(tr);
  }
}

document.getElementById('valuation-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('form-error');
  errorEl.textContent = '';

  const payload = {
    locationId: Number(document.getElementById('locationId').value),
    plotAreaSqm: Number(document.getElementById('plotAreaSqm').value),
    titleType: document.getElementById('titleType').value,
    frontageType: document.getElementById('frontageType').value,
    infrastructureLevel: document.getElementById('infrastructureLevel').value,
    landUse: document.getElementById('landUse').value,
  };

  const res = await fetch('/api/valuation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();

  if (!res.ok) {
    errorEl.textContent = data.error || 'Something went wrong.';
    document.getElementById('result-card').hidden = true;
    return;
  }
  renderResult(data);
});

document.getElementById('comparable-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const messageEl = document.getElementById('comparable-message');
  const locationId = document.getElementById('compLocationId').value;

  const payload = {
    sale_price: Number(document.getElementById('salePrice').value),
    plot_area_sqm: Number(document.getElementById('compPlotAreaSqm').value),
    sale_date: document.getElementById('saleDate').value,
    source_type: document.getElementById('sourceType').value,
  };

  const res = await fetch(`/api/locations/${locationId}/comparables`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();

  if (!res.ok) {
    messageEl.textContent = data.error || 'Something went wrong.';
    messageEl.className = 'error';
    return;
  }
  messageEl.textContent = 'Comparable sale added. Base rate updated.';
  messageEl.className = '';
  document.getElementById('comparable-form').reset();
  loadLocations();
  loadAccuracy();
});

async function loadAccuracy() {
  const el = document.getElementById('accuracy-content');
  const res = await fetch('/api/backtest');
  const data = await res.json();

  if (!data.measurable) {
    el.textContent = data.message;
    return;
  }
  el.innerHTML =
    `Based on ${data.testCount} verified sale${data.testCount === 1 ? '' : 's'} held out and predicted in advance: ` +
    `<strong>${data.impliedAccuracyPct}%</strong> implied accuracy (mean error ${(data.meanAbsolutePercentError * 100).toFixed(1)}%). ` +
    `This number only grows meaningful as more verified transactions are recorded.`;
}

loadLocations();
loadAccuracy();
