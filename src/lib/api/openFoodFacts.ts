const BASE_URL = 'https://world.openfoodfacts.org';
const USER_AGENT = 'Forkcast - React Native - v1.0';

export type OpenFoodFactsProduct = {
  barcode: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  imageUrl: string | null;
  source: 'openfoodfacts';
};

type RawNutriments = {
  'energy-kcal_100g'?: number;
  proteins_100g?: number;
  carbohydrates_100g?: number;
  fat_100g?: number;
};

type RawProduct = {
  code?: string;
  product_name?: string;
  nutriments?: RawNutriments;
  image_front_small_url?: string;
  image_small_url?: string;
};

function toProduct(raw: RawProduct): OpenFoodFactsProduct | null {
  const nutriments = raw.nutriments;
  if (!raw.code || !raw.product_name || !nutriments) return null;
  if (nutriments['energy-kcal_100g'] == null) return null;

  return {
    barcode: raw.code,
    name: raw.product_name,
    calories: nutriments['energy-kcal_100g'],
    protein: nutriments.proteins_100g ?? 0,
    carbs: nutriments.carbohydrates_100g ?? 0,
    fat: nutriments.fat_100g ?? 0,
    imageUrl: raw.image_front_small_url ?? raw.image_small_url ?? null,
    source: 'openfoodfacts',
  };
}

export async function searchOpenFoodFactsByName(query: string): Promise<OpenFoodFactsProduct[]> {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '20',
    fields: 'code,product_name,nutriments,image_front_small_url,image_small_url',
  });

  const response = await fetch(`${BASE_URL}/cgi/search.pl?${params.toString()}`, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!response.ok) {
    throw new Error(`Open Food Facts search failed: ${response.status}`);
  }

  const data: { products?: RawProduct[] } = await response.json();
  return (data.products ?? []).map(toProduct).filter((product): product is OpenFoodFactsProduct => product !== null);
}

export async function getOpenFoodFactsByBarcode(barcode: string): Promise<OpenFoodFactsProduct | null> {
  const response = await fetch(
    `${BASE_URL}/api/v2/product/${encodeURIComponent(barcode)}.json?fields=code,product_name,nutriments,image_front_small_url,image_small_url`,
    { headers: { 'User-Agent': USER_AGENT } },
  );
  if (!response.ok) {
    throw new Error(`Open Food Facts lookup failed: ${response.status}`);
  }

  const data: { status?: number; product?: RawProduct } = await response.json();
  if (data.status !== 1 || !data.product) return null;

  return toProduct(data.product);
}
