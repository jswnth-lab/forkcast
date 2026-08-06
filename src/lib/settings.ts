import { getDatabase } from '@/lib/db';

const ONBOARDING_COMPLETE_KEY = 'onboarding_complete';

export async function getSetting(key: string): Promise<string | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
}

export async function hasCompletedOnboarding(): Promise<boolean> {
  return (await getSetting(ONBOARDING_COMPLETE_KEY)) === 'true';
}

export async function setOnboardingComplete(): Promise<void> {
  await setSetting(ONBOARDING_COMPLETE_KEY, 'true');
}
