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
    (location_id, sale_price, plot_area_sqm, sale_date, title_type, frontage_type, infrastructure_level, land_use, source)
  VALUES (@location_id, @sale_price, @plot_area_sqm, @sale_date, @title_type, @frontage_type, @infrastructure_level, @land_use, @source)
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

  const sampleSales = [
    { location_id: lekki.lastInsertRowid, sale_price: 45000000, plot_area_sqm: 650, sale_date: '2025-03-10', title_type: 'certificate_of_occupancy', frontage_type: 'corner', infrastructure_level: 'full', land_use: 'residential', source: 'agent_listing' },
    { location_id: lekki.lastInsertRowid, sale_price: 38000000, plot_area_sqm: 600, sale_date: '2025-06-22', title_type: 'certificate_of_occupancy', frontage_type: 'interior', infrastructure_level: 'full', land_use: 'residential', source: 'agent_listing' },
    { location_id: lekki.lastInsertRowid, sale_price: 41500000, plot_area_sqm: 620, sale_date: '2024-11-05', title_type: 'governors_consent', frontage_type: 'interior', infrastructure_level: 'partial', land_use: 'residential', source: 'valuer_record' },
    { location_id: ajah.lastInsertRowid, sale_price: 18000000, plot_area_sqm: 600, sale_date: '2025-05-15', title_type: 'deed_of_assignment', frontage_type: 'interior', infrastructure_level: 'partial', land_use: 'residential', source: 'agent_listing' },
    { location_id: ajah.lastInsertRowid, sale_price: 21000000, plot_area_sqm: 650, sale_date: '2025-08-01', title_type: 'deed_of_assignment', frontage_type: 'corner', infrastructure_level: 'basic', land_use: 'residential', source: 'agent_listing' },
  ];

  for (const sale of sampleSales) {
    insertSale.run(sale);
  }

  return { skippedSampleData: false, locations: 2, sales: sampleSales.length };
});

if (require.main === module) {
  const result = seed();
  console.log('Seed complete:', result);
}

module.exports = seed;
