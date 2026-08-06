import { getDatabase } from './db';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type NewLog = {
  foodId: number;
  quantity: number;
  mealType: MealType;
  loggedAt?: string;
};

export type LogWithFood = {
  id: number;
  food_id: number;
  quantity: number;
  meal_type: MealType;
  logged_at: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type DailyTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export async function insertLog({ foodId, quantity, mealType, loggedAt }: NewLog): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO logs (food_id, quantity, meal_type, logged_at)
     VALUES (?, ?, ?, COALESCE(?, datetime('now')))`,
    [foodId, quantity, mealType, loggedAt ?? null],
  );
  return result.lastInsertRowId;
}

export async function getLogsForDate(date: string): Promise<LogWithFood[]> {
  const db = await getDatabase();
  return db.getAllAsync<LogWithFood>(
    `SELECT logs.id, logs.food_id, logs.quantity, logs.meal_type, logs.logged_at,
            foods.name, foods.calories, foods.protein, foods.carbs, foods.fat
     FROM logs
     JOIN foods ON foods.id = logs.food_id
     WHERE date(logs.logged_at) = date(?)
     ORDER BY logs.logged_at ASC`,
    [date],
  );
}

export async function deleteLog(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM logs WHERE id = ?', [id]);
}

// Distinct days with at least one log, within the week (Sun-Sat) containing
// `date` — drives the Weekly Progress banner's "days elapsed" ring.
export async function getDaysLoggedThisWeek(date: string): Promise<number> {
  const db = await getDatabase();
  const reference = new Date(`${date}T00:00:00`);
  const weekStart = new Date(reference);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekStartStr = weekStart.toISOString().slice(0, 10);

  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(DISTINCT date(logged_at)) AS count
     FROM logs
     WHERE date(logged_at) >= date(?) AND date(logged_at) <= date(?)`,
    [weekStartStr, date],
  );
  return row?.count ?? 0;
}

export async function getDailyTotals(date: string): Promise<DailyTotals> {
  const db = await getDatabase();
  const totals = await db.getFirstAsync<DailyTotals>(
    `SELECT
       COALESCE(SUM(foods.calories * logs.quantity), 0) AS calories,
       COALESCE(SUM(foods.protein * logs.quantity), 0) AS protein,
       COALESCE(SUM(foods.carbs * logs.quantity), 0) AS carbs,
       COALESCE(SUM(foods.fat * logs.quantity), 0) AS fat
     FROM logs
     JOIN foods ON foods.id = logs.food_id
     WHERE date(logs.logged_at) = date(?)`,
    [date],
  );
  return totals ?? { calories: 0, protein: 0, carbs: 0, fat: 0 };
}
