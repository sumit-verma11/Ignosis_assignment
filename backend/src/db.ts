import { DatabaseSync } from 'node:sqlite';
import { parse } from 'csv-parse/sync';
import fs from 'fs';
import path from 'path';
import { STATE_META } from './constants/states';
import type { Store, StateCount } from './types';

let db: DatabaseSync;
let stateCountsCache: StateCount[] = [];

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    brand_initial TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    state TEXT NOT NULL,
    city TEXT,
    status TEXT,
    type TEXT,
    channel TEXT
  )
`;

export function getDb(): DatabaseSync {
  return db;
}

export function getStateCounts(): StateCount[] {
  return stateCountsCache;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 100) / 10}k`;
  return String(n);
}

function buildStateCountsCache(): void {
  const rows = db
    .prepare(`SELECT state, COUNT(*) as count FROM stores GROUP BY state`)
    .all() as unknown as { state: string; count: number }[];

  stateCountsCache = rows
    .map((row) => {
      const meta = STATE_META[row.state];
      if (!meta) return null;
      return {
        state: row.state,
        abbr: meta.abbr,
        count: row.count,
        lat: meta.lat,
        lng: meta.lng,
        label: `${meta.abbr} ${formatCount(row.count)}`,
      } as StateCount & { label: string };
    })
    .filter(Boolean) as StateCount[];
}

export function getStoresInBounds(
  swLat: number,
  swLng: number,
  neLat: number,
  neLng: number,
  limit = 500,
  filters: { status?: string; brand?: string; state?: string } = {}
): Store[] {
  const conditions: string[] = [
    'latitude  BETWEEN ? AND ?',
    'longitude BETWEEN ? AND ?',
  ];
  const params: (string | number)[] = [swLat, neLat, swLng, neLng];

  if (filters.status) {
    conditions.push('LOWER(status) = LOWER(?)');
    params.push(filters.status);
  }
  if (filters.brand) {
    conditions.push('brand_initial LIKE ?');
    params.push(`${filters.brand.toUpperCase()}%`);
  }
  if (filters.state) {
    conditions.push('state = ?');
    params.push(filters.state.toLowerCase());
  }

  params.push(limit);

  return db
    .prepare(
      `SELECT id, brand_initial, latitude, longitude, state, city, status, type, channel
       FROM stores
       WHERE ${conditions.join(' AND ')}
       LIMIT ?`
    )
    .all(...params) as unknown as Store[];
}

export function getAllStores(): Store[] {
  return db
    .prepare(`SELECT id, brand_initial, latitude, longitude, state, city, status, type FROM stores`)
    .all() as unknown as Store[];
}

function seedFromCsv(csvPath: string): void {
  console.log(`Seeding DB from ${csvPath} …`);
  const raw = fs.readFileSync(csvPath, 'utf8');

  const records = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO stores
      (id, brand_initial, latitude, longitude, state, city, status, type, channel)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  let inserted = 0;
  for (const [i, row] of records.entries()) {
    const lat = parseFloat(row['latitude'] ?? row['lat'] ?? '');
    const lng = parseFloat(row['longitude'] ?? row['lng'] ?? '');
    if (isNaN(lat) || isNaN(lng)) continue;

    // CSV uses 'brand_name' (multi-char) — store as-is
    const brand = (row['brand_name'] ?? row['brand_initial'] ?? row['brand'] ?? '?').trim().toUpperCase();
    // Normalize state to lowercase for consistent lookup
    const state = (row['state'] ?? '').trim().toLowerCase();
    insert.run(
      row['id'] ?? String(i),
      brand,
      lat,
      lng,
      state,
      (row['city'] ?? '').trim(),
      row['status'] ?? '',
      row['type'] ?? '',
      row['channel'] ?? ''
    );
    inserted++;
  }
  db.exec('COMMIT');
  console.log(`Seeded ${inserted} stores.`);
}

export function initDb(dbPath: string, csvPath: string): void {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  db = new DatabaseSync(dbPath);

  // WAL mode allows concurrent reads while the seed transaction is writing
  db.exec('PRAGMA journal_mode = WAL');
  db.exec(CREATE_TABLE);
  // Composite index on (lat, lng) makes BETWEEN viewport queries fast at tier 3
  db.exec(`CREATE INDEX IF NOT EXISTS idx_lat_lng ON stores (latitude, longitude)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_state ON stores (state)`);

  const { n } = db.prepare(`SELECT COUNT(*) as n FROM stores`).get() as unknown as { n: number };

  if (n === 0) {
    if (!fs.existsSync(csvPath)) {
      console.warn(`[WARN] CSV not found at ${csvPath}. Map will load empty.`);
      console.warn(`       Place stores.csv in backend/data/ and restart.`);
    } else {
      seedFromCsv(csvPath);
    }
  } else {
    console.log(`DB already has ${n} stores, skipping seed.`);
  }

  buildStateCountsCache();
  console.log(`State cache built (${stateCountsCache.length} states).`);
}
