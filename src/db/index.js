const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'luce-x.sqlite');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS comparable_sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_id INTEGER NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    sale_price REAL NOT NULL,
    plot_area_sqm REAL NOT NULL,
    sale_date TEXT NOT NULL,
    title_type TEXT NOT NULL DEFAULT 'deed_of_assignment',
    frontage_type TEXT NOT NULL DEFAULT 'interior',
    infrastructure_level TEXT NOT NULL DEFAULT 'basic',
    land_use TEXT NOT NULL DEFAULT 'residential',
    source TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS adjustment_factors (
    category TEXT NOT NULL,
    key TEXT NOT NULL,
    multiplier REAL NOT NULL,
    PRIMARY KEY (category, key)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_comparable_sales_location ON comparable_sales(location_id);
`);

// source_type was added after the initial schema; migrate existing databases in place.
const hasSourceType = db
  .prepare("SELECT 1 FROM pragma_table_info('comparable_sales') WHERE name = 'source_type'")
  .get();
if (!hasSourceType) {
  db.exec(`
    ALTER TABLE comparable_sales ADD COLUMN source_type TEXT NOT NULL DEFAULT 'agent_submitted';
  `);
}

module.exports = db;
