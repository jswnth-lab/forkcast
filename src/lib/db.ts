import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'forkcast.db';

// Keep in sync with src/lib/db-schema.sql
const MIGRATIONS = `
CREATE TABLE IF NOT EXISTS foods (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  name     TEXT NOT NULL,
  calories REAL NOT NULL,
  protein  REAL NOT NULL,
  carbs    REAL NOT NULL,
  fat      REAL NOT NULL,
  source   TEXT NOT NULL CHECK (source IN ('openfoodfacts', 'usda', 'ai_estimate', 'manual')),
  barcode  TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_foods_barcode ON foods (barcode) WHERE barcode IS NOT NULL;

CREATE TABLE IF NOT EXISTS logs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  food_id   INTEGER NOT NULL REFERENCES foods (id) ON DELETE CASCADE,
  quantity  REAL NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  logged_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_logs_food_id ON logs (food_id);
CREATE INDEX IF NOT EXISTS idx_logs_logged_at ON logs (logged_at);

CREATE TABLE IF NOT EXISTS goals (
  id                    INTEGER PRIMARY KEY CHECK (id = 1),
  daily_calorie_target  INTEGER NOT NULL,
  protein_target        REAL,
  carbs_target          REAL,
  fat_target            REAL,
  step_goal             INTEGER
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS info (
  id     INTEGER PRIMARY KEY CHECK (id = 1),
  name   TEXT NOT NULL,
  age    INTEGER,
  weight REAL,
  height REAL,
  goal   TEXT CHECK (goal IN ('cut', 'gain', 'maintain'))
);
`;

// Names of the fake foods a now-removed seeding step used to insert on first
// launch — one-time cleanup for installs that already have them.
const DEMO_FOOD_NAMES = ['Oatmeal with berries', 'Grilled chicken salad', 'Salmon with rice', 'Apple'];
const DEMO_PURGE_FLAG = 'demo_data_purged';

async function purgeDemoDataOnce(database: SQLiteDatabase): Promise<void> {
  const flag = await database.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [
    DEMO_PURGE_FLAG,
  ]);
  if (flag) return;

  const placeholders = DEMO_FOOD_NAMES.map(() => '?').join(', ');
  await database.runAsync(
    `DELETE FROM logs WHERE food_id IN (
       SELECT id FROM foods WHERE name IN (${placeholders}) AND source = 'manual' AND barcode IS NULL
     )`,
    DEMO_FOOD_NAMES,
  );
  await database.runAsync(
    `DELETE FROM foods WHERE name IN (${placeholders}) AND source = 'manual' AND barcode IS NULL`,
    DEMO_FOOD_NAMES,
  );
  await database.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, 'true')
     ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    [DEMO_PURGE_FLAG],
  );
}

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function addColumnIfMissing(database: SQLiteDatabase, table: string, column: string, definition: string) {
  try {
    await database.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  } catch {
    // Column already exists — ALTER TABLE ADD COLUMN has no IF NOT EXISTS
    // guard on older SQLite, so we just swallow the duplicate-column error.
  }
}

async function openDatabase(): Promise<SQLiteDatabase> {
  const database = await openDatabaseAsync(DATABASE_NAME);
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.execAsync('PRAGMA foreign_keys = ON;');
  await database.execAsync(MIGRATIONS);
  await addColumnIfMissing(database, 'goals', 'step_goal', 'INTEGER');
  await addColumnIfMissing(database, 'info', 'goal', 'TEXT');
  await purgeDemoDataOnce(database);
  return database;
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabase();
  }
  return databasePromise;
}
