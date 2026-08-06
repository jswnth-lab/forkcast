// Kind, varied commentary for the meal cards' calorie progress — never
// guilt-trippy, even when a meal is over its budget.
export const MEAL_COMMENT_TIERS = {
  empty: [
    "Nothing yet — your stomach is filing a complaint.",
    'Empty plate energy. Time to fix that.',
    "Still waiting on this one... any time now.",
    "A blank canvas. Feed it something good.",
  ],
  moderate: [
    'Plenty of room left.',
    'Just getting started.',
    'Light and easy so far.',
    'Comfortably under — go ahead.',
  ],
  near: [
    'Getting close, pace it out.',
    'Almost there, one more bite of room.',
    'Closing in on the goal.',
    'Nearly full up on this one.',
  ],
  full: [
    "Chef's kiss — right on target.",
    'Nailed it.',
    'Textbook portion.',
    'Spot on for this meal.',
  ],
  over: [
    'A little over, no judgement.',
    'Ran a bit hot — happens.',
    'Slightly past goal, no biggie.',
    'Over budget, under no pressure.',
  ],
} as const;

export type MealCommentTier = keyof typeof MEAL_COMMENT_TIERS;

export function getMealCommentTier(calories: number, budget: number): MealCommentTier {
  if (calories <= 0) return 'empty';

  const ratio = calories / budget;
  if (ratio < 0.9) return 'moderate';
  if (ratio < 1.0) return 'near';
  if (ratio <= 1.05) return 'full';
  return 'over';
}

function hashLabel(label: string) {
  let hash = 0;
  for (let i = 0; i < label.length; i++) hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  return hash;
}

export type MealCommentInput = {
  label: string;
  calories: number;
  budget: number;
};

// Assigns each meal a comment from its tier, walking forward from a
// label-derived starting point so a comment already used by a sibling card
// in this batch is skipped when another option in the same tier is free.
export function assignMealComments(meals: MealCommentInput[]): Record<string, string> {
  const used = new Set<string>();
  const result: Record<string, string> = {};

  for (const meal of meals) {
    const tier = getMealCommentTier(meal.calories, meal.budget);
    const options = MEAL_COMMENT_TIERS[tier];
    const startIndex = hashLabel(meal.label) % options.length;

    let chosen: string = options[startIndex];
    for (let i = 0; i < options.length; i++) {
      const candidate = options[(startIndex + i) % options.length];
      if (!used.has(candidate)) {
        chosen = candidate;
        break;
      }
    }

    used.add(chosen);
    result[meal.label] = chosen;
  }

  return result;
}
