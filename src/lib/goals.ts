import { getDatabase } from '@/lib/db';

export type Goals = {
  dailyCalorieTarget: number;
  proteinTarget: number | null;
  carbsTarget: number | null;
  fatTarget: number | null;
  stepGoal: number | null;
};

type GoalsRow = {
  daily_calorie_target: number;
  protein_target: number | null;
  carbs_target: number | null;
  fat_target: number | null;
  step_goal: number | null;
};

export async function saveGoals(goals: {
  dailyCalorieTarget: number;
  proteinTarget?: number | null;
  carbsTarget?: number | null;
  fatTarget?: number | null;
  stepGoal?: number | null;
}): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO goals (id, daily_calorie_target, protein_target, carbs_target, fat_target, step_goal)
     VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       daily_calorie_target = excluded.daily_calorie_target,
       protein_target = excluded.protein_target,
       carbs_target = excluded.carbs_target,
       fat_target = excluded.fat_target,
       step_goal = excluded.step_goal`,
    [
      goals.dailyCalorieTarget,
      goals.proteinTarget ?? null,
      goals.carbsTarget ?? null,
      goals.fatTarget ?? null,
      goals.stepGoal ?? null,
    ],
  );
}

export async function getGoals(): Promise<Goals | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<GoalsRow>(
    'SELECT daily_calorie_target, protein_target, carbs_target, fat_target, step_goal FROM goals WHERE id = 1',
  );
  if (!row) return null;

  return {
    dailyCalorieTarget: row.daily_calorie_target,
    proteinTarget: row.protein_target,
    carbsTarget: row.carbs_target,
    fatTarget: row.fat_target,
    stepGoal: row.step_goal,
  };
}
