const USDA_API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY;

if (!USDA_API_KEY) {
  console.warn(
    'EXPO_PUBLIC_USDA_API_KEY is not set — add it to .env.local. USDA FoodData Central lookups will fail.',
  );
}

export function getUsdaApiKey(): string {
  if (!USDA_API_KEY) {
    throw new Error('EXPO_PUBLIC_USDA_API_KEY is not set — add it to .env.local');
  }
  return USDA_API_KEY;
}

const BASE_URL = 'https://api.nal.usda.gov/fdc/v1';

// Foundation + SR Legacy are USDA's generic/whole-food entries (e.g. "Bananas,
// raw"), as opposed to "Branded" packaged products — which Open Food Facts
// already covers via barcode. Scoping the search to these two keeps results
// relevant for manual whole-food logging.
const WHOLE_FOOD_DATA_TYPES = 'Foundation,SR Legacy';

const NUTRIENT_NUMBER = {
  calories: '208',
  protein: '203',
  carbs: '205',
  fat: '204',
} as const;

export type UsdaFood = {
  fdcId: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source: 'usda';
};

type RawFoodNutrient = {
  nutrientNumber?: string;
  value?: number;
};

type RawFood = {
  fdcId: number;
  description: string;
  foodNutrients?: RawFoodNutrient[];
};

function findNutrientValue(nutrients: RawFoodNutrient[], nutrientNumber: string): number {
  return nutrients.find((n) => n.nutrientNumber === nutrientNumber)?.value ?? 0;
}

function toUsdaFood(raw: RawFood): UsdaFood {
  const nutrients = raw.foodNutrients ?? [];
  return {
    fdcId: raw.fdcId,
    name: raw.description,
    calories: findNutrientValue(nutrients, NUTRIENT_NUMBER.calories),
    protein: findNutrientValue(nutrients, NUTRIENT_NUMBER.protein),
    carbs: findNutrientValue(nutrients, NUTRIENT_NUMBER.carbs),
    fat: findNutrientValue(nutrients, NUTRIENT_NUMBER.fat),
    source: 'usda',
  };
}

export async function searchUsdaFoods(query: string): Promise<UsdaFood[]> {
  const params = new URLSearchParams({
    query,
    dataType: WHOLE_FOOD_DATA_TYPES,
    pageSize: '20',
    api_key: getUsdaApiKey(),
  });

  const response = await fetch(`${BASE_URL}/foods/search?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`USDA FoodData Central search failed: ${response.status}`);
  }

  const data: { foods?: RawFood[] } = await response.json();
  return (data.foods ?? []).map(toUsdaFood);
}
