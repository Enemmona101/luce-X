const db = require('./index');

const DEFAULT_FACTORS = [
  // title_type: strength of legal title
  ['title_type', 'certificate_of_occupancy', 1.15],
  ['title_type', 'governors_consent', 1.05],
  ['title_type', 'deed_of_assignment', 1.0],
  ['title_type', 'excision', 0.85],
  ['title_type', 'no_title', 0.65],

  // frontage_type: plot position/road frontage
  ['frontage_type', 'corner', 1.15],
  ['frontage_type', 'dual_frontage', 1.10],
  ['frontage_type', 'interior', 1.0],

  // infrastructure_level: roads, electricity, water, drainage
  ['infrastructure_level', 'full', 1.3],
  ['infrastructure_level', 'partial', 1.1],
  ['infrastructure_level', 'basic', 1.0],
  ['infrastructure_level', 'none', 0.75],

  // land_use: zoning/permitted use
  ['land_use', 'commercial', 1.4],
  ['land_use', 'mixed_use', 1.2],
  ['land_use', 'residential', 1.0],
  ['land_use', 'agricultural', 0.6],
];

const DEFAULT_SETTINGS = [
  // Annual price appreciation used to time-adjust older comparable sales to today's value.
  ['annual_appreciation_rate', '0.08'],
];

const upsertFactor = db.prepare(`
  INSERT INTO adjustment_factors (category, key, multiplier)
  VALUES (?, ?, ?)
  ON CONFLICT(category, key) DO UPDATE SET multiplier = excluded.multiplier
`);

const upsertSetting = db.prepare(`
  INSERT INTO settings (key, value) VALUES (?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value
`);

const insertLocation = db.prepare(`
  INSERT INTO locations (name, city, state) VALUES (?, ?, ?)
`);

const insertSale = db.prepare(`
  INSERT INTO comparable_sales
    (location_id, sale_price, plot_area_sqm, sale_date, title_type, frontage_type, infrastructure_level, land_use, source, source_type)
  VALUES (@location_id, @sale_price, @plot_area_sqm, @sale_date, @title_type, @frontage_type, @infrastructure_level, @land_use, @source, @source_type)
`);

const seed = db.transaction(() => {
  for (const [category, key, multiplier] of DEFAULT_FACTORS) {
    upsertFactor.run(category, key, multiplier);
  }
  for (const [key, value] of DEFAULT_SETTINGS) {
    upsertSetting.run(key, value);
  }

  const existing = db.prepare('SELECT COUNT(*) AS c FROM locations').get();
  if (existing.c > 0) {
    return { skippedSampleData: true };
  }

  const lekki = insertLocation.run('Lekki Phase 1', 'Lagos', 'Lagos');
  const ajah = insertLocation.run('Ajah', 'Lagos', 'Lagos');

  // Abuja: Wuse 2 and Maitama get ONE illustrative unverified estimate each, sourced from
  // public web search (Aug 2026) - see source field. These are NOT confirmed transactions;
  // source_type: 'public_estimate_unverified' keeps the app honest about that (low confidence,
  // wide range, visible warning) until real comparable sales replace them. Asokoro, Jabi and
  // Mabushi are added with zero comparables deliberately: search turned up only whole-property
  // or ambiguous-unit figures for them, and inventing a plot size to force a rate would be
  // fabricating data rather than reporting it - they wait for real entries instead.
  const wuse2 = insertLocation.run('Wuse 2', 'Abuja', 'FCT');
  const maitama = insertLocation.run('Maitama', 'Abuja', 'FCT');
  insertLocation.run('Asokoro', 'Abuja', 'FCT');
  insertLocation.run('Jabi', 'Abuja', 'FCT');
  insertLocation.run('Mabushi', 'Abuja', 'FCT');

  const sampleSales = [
    { location_id: lekki.lastInsertRowid, sale_price: 45000000, plot_area_sqm: 650, sale_date: '2025-03-10', title_type: 'certificate_of_occupancy', frontage_type: 'corner', infrastructure_level: 'full', land_use: 'residential', source: 'agent_listing', source_type: 'agent_submitted' },
    { location_id: lekki.lastInsertRowid, sale_price: 38000000, plot_area_sqm: 600, sale_date: '2025-06-22', title_type: 'certificate_of_occupancy', frontage_type: 'interior', infrastructure_level: 'full', land_use: 'residential', source: 'agent_listing', source_type: 'agent_submitted' },
    { location_id: lekki.lastInsertRowid, sale_price: 41500000, plot_area_sqm: 620, sale_date: '2024-11-05', title_type: 'governors_consent', frontage_type: 'interior', infrastructure_level: 'partial', land_use: 'residential', source: 'valuer_record', source_type: 'valuer_verified' },
    { location_id: ajah.lastInsertRowid, sale_price: 18000000, plot_area_sqm: 600, sale_date: '2025-05-15', title_type: 'deed_of_assignment', frontage_type: 'interior', infrastructure_level: 'partial', land_use: 'residential', source: 'agent_listing', source_type: 'agent_submitted' },
    { location_id: ajah.lastInsertRowid, sale_price: 21000000, plot_area_sqm: 650, sale_date: '2025-08-01', title_type: 'deed_of_assignment', frontage_type: 'corner', infrastructure_level: 'basic', land_use: 'residential', source: 'agent_listing', source_type: 'agent_submitted' },

    // plot_area_sqm: 1 so sale_price stores the per-sqm rate directly - the source quoted
    // a rate, not a specific plot, and inventing a plot size would misrepresent that.
    { location_id: wuse2.lastInsertRowid, sale_price: 2500000, plot_area_sqm: 1, sale_date: '2026-08-27', title_type: 'certificate_of_occupancy', frontage_type: 'interior', infrastructure_level: 'full', land_use: 'residential', source: 'Public web market commentary (PropertyPro/aggregator sites), accessed Aug 2026 - unverified, not a confirmed transaction', source_type: 'public_estimate_unverified' },
    { location_id: maitama.lastInsertRowid, sale_price: 1800000, plot_area_sqm: 1, sale_date: '2026-08-27', title_type: 'certificate_of_occupancy', frontage_type: 'interior', infrastructure_level: 'full', land_use: 'residential', source: 'Public web market commentary (PropertyPro/aggregator sites), accessed Aug 2026 - unverified, not a confirmed transaction', source_type: 'public_estimate_unverified' },
  ];

  for (const sale of sampleSales) {
    insertSale.run(sale);
  }

  return { skippedSampleData: false, locations: 7, sales: sampleSales.length };
});

if (require.main === module) {
  const result = seed();
  console.log('Seed complete:', result);
}

module.exports = seed;
