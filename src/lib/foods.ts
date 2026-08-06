import { getDatabase } from './db';

export type FoodSource = 'openfoodfacts' | 'usda' | 'ai_estimate' | 'manual';

export type NewFood = {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source: FoodSource;
  barcode?: string | null;
};

// Reuses an existing row (matched by barcode) instead of inserting a
// duplicate when the same barcoded product is looked up again.
export async function insertFood(food: NewFood): Promise<number> {
  const db = await getDatabase();

  if (food.barcode) {
    const existing = await db.getFirstAsync<{ id: number }>('SELECT id FROM foods WHERE barcode = ?', [
      food.barcode,
    ]);
    if (existing) return existing.id;
  }

  const result = await db.runAsync(
    `INSERT INTO foods (name, calories, protein, carbs, fat, source, barcode)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [food.name, food.calories, food.protein, food.carbs, food.fat, food.source, food.barcode ?? null],
  );
  return result.lastInsertRowId;
}
