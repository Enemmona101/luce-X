const currency = (n) =>
  '₦' + Number(n).toLocaleString('en-NG', { maximumFractionDigits: 0 });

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
      option.textContent = `${loc.name}, ${loc.city} (${rate})`;
      select.appendChild(option);
    }
  }
}

function renderResult(result) {
  document.getElementById('result-card').hidden = false;
  document.getElementById('result-total').textContent =
    `${currency(result.totalValue)} total (${currency(result.valuePerSqm)}/m²)`;
  document.getElementById('result-range').textContent =
    `Likely range: ${currency(result.range.low)} – ${currency(result.range.high)} (±${Math.round(result.range.pct * 100)}%)`;
  document.getElementById('result-confidence').textContent =
    `Confidence: ${result.confidence} (based on ${result.sampleSize} comparable sale${result.sampleSize === 1 ? '' : 's'})`;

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
    tr.innerHTML = `<td>${c.saleDate}</td><td>${currency(c.rawPricePerSqm)}</td><td>${currency(c.adjustedPricePerSqm)}</td>`;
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
});

loadLocations();
