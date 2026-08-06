import { getDatabase } from '@/lib/db';

export type UserGoalType = 'cut' | 'gain' | 'maintain';

export type UserInfo = {
  name: string;
  age: number | null;
  weight: number | null;
  height: number | null;
  goal: UserGoalType | null;
};

export async function saveUserInfo(info: Partial<UserInfo> & { name: string }): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO info (id, name, age, weight, height, goal) VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       name = excluded.name,
       age = excluded.age,
       weight = excluded.weight,
       height = excluded.height,
       goal = COALESCE(excluded.goal, info.goal)`,
    [info.name, info.age ?? null, info.weight ?? null, info.height ?? null, info.goal ?? null],
  );
}

export async function saveUserGoalType(goal: UserGoalType): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('UPDATE info SET goal = ? WHERE id = 1', [goal]);
}

export async function getUserInfo(): Promise<UserInfo | null> {
  const database = await getDatabase();
  return database.getFirstAsync<UserInfo>('SELECT name, age, weight, height, goal FROM info WHERE id = 1');
}
