-- Forkcast local SQLite schema (expo-sqlite)
--
-- foods  : one row per distinct food item, nutrient values are PER SERVING
--          (whatever "serving" means for that food's source — a scanned
--          barcode item's label serving, a search result's default unit,
--          or the AI's estimated portion from a photo).
-- logs   : one row per time a food is eaten; quantity is a multiplier
--          against the linked food's per-serving nutrient values
--          (e.g. quantity 1.5 = one and a half servings of that food).
-- goals  : single current target row (id is pinned to 1, no history).
--
-- This file is the reference design doc. The migration actually run
-- against the on-device database lives in src/lib/db.ts — keep the two
-- in sync when the schema changes.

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

-- Simple key/value store for app-level flags (e.g. onboarding completion)
-- that don't warrant their own table.
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Basic user info collected during onboarding (single current row, id
-- pinned to 1, no history — same pattern as `goals`).
CREATE TABLE IF NOT EXISTS info (
  id     INTEGER PRIMARY KEY CHECK (id = 1),
  name   TEXT NOT NULL,
  age    INTEGER,
  weight REAL,
  height REAL,
  goal   TEXT CHECK (goal IN ('cut', 'gain', 'maintain'))
);
