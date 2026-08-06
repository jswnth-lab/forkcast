// Rough, sex-agnostic health estimates for a first daily-goal suggestion —
// not medical advice, just a sensible starting point the user can adjust
// later once real goal editing exists.

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

// Mifflin-St Jeor BMR, averaged across the male/female offset (+5 / -161)
// since we don't collect sex — splits the difference at -78.
function estimateBmr(weightKg: number, heightCm: number, age: number): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 78;
}

// Assumes a lightly active lifestyle (BMR x 1.375) as a neutral default.
const ACTIVITY_MULTIPLIER = 1.375;

export type GoalType = 'cut' | 'gain' | 'maintain';

// ~1lb/week deficit or surplus, a common conservative default.
const GOAL_ADJUSTMENT: Record<GoalType, number> = {
  cut: -500,
  gain: 500,
  maintain: 0,
};

const MIN_CALORIE_TARGET = 1200;

export function calculateDailyCalorieTarget(
  weightKg: number,
  heightCm: number,
  age: number,
  goal: GoalType = 'maintain',
): number {
  const tdee = estimateBmr(weightKg, heightCm, age) * ACTIVITY_MULTIPLIER + GOAL_ADJUSTMENT[goal];
  return Math.max(MIN_CALORIE_TARGET, Math.round(tdee / 50) * 50);
}

// Nudges the standard 10,000-step baseline based on BMI category.
export function calculateStepGoal(bmi: number): number {
  const category = getBmiCategory(bmi);
  switch (category) {
    case 'underweight':
      return 7000;
    case 'normal':
      return 9000;
    case 'overweight':
      return 10000;
    case 'obese':
      return 11000;
  }
}
