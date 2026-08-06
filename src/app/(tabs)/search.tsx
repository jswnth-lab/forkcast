import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { FoodImage } from '@/components/food-image';
import { searchOpenFoodFactsByName, searchUsdaFoods } from '@/lib/api';

type SearchResult = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source: 'openfoodfacts' | 'usda';
  barcode?: string;
  imageUrl: string | null;
};

export default function SearchFoodScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (result: SearchResult) => {
    router.push({
      pathname: '/food-detail',
      params: {
        name: result.name,
        calories: String(result.calories),
        protein: String(result.protein),
        carbs: String(result.carbs),
        fat: String(result.fat),
        source: result.source,
        barcode: result.barcode ?? '',
        imageUrl: result.imageUrl ?? '',
      },
    });
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);

    const [offResult, usdaResult] = await Promise.allSettled([
      searchOpenFoodFactsByName(query),
      searchUsdaFoods(query),
    ]);

    const merged: SearchResult[] = [];
    if (offResult.status === 'fulfilled') {
      merged.push(
        ...offResult.value.map((food) => ({
          id: `off-${food.barcode}`,
          name: food.name,
          calories: food.calories,
          protein: food.protein,
          carbs: food.carbs,
          fat: food.fat,
          source: food.source,
          barcode: food.barcode,
          imageUrl: food.imageUrl,
        })),
      );
    }
    if (usdaResult.status === 'fulfilled') {
      merged.push(
        ...usdaResult.value.map((food) => ({
          id: `usda-${food.fdcId}`,
          name: food.name,
          calories: food.calories,
          protein: food.protein,
          carbs: food.carbs,
          fat: food.fat,
          source: food.source,
          imageUrl: null,
        })),
      );
    }

    if (offResult.status === 'rejected' && usdaResult.status === 'rejected') {
      setError('Both searches failed.');
    }

    setResults(merged);
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView className="flex-1 px-[5%] pt-[5%]">
        <AppHeader />

        <Text className="mt-4 text-2xl font-semibold text-ink">Search Food</Text>

        <View className="mt-4 flex-row gap-2">
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            placeholder="Search by product name..."
            placeholderTextColor="#8A8F98"
            className="flex-1 rounded-2xl bg-frost/60 px-4 py-3 text-ink"
          />
          <Pressable onPress={handleSearch} className="items-center justify-center rounded-2xl bg-sky px-5 active:opacity-80">
            <Text className="font-semibold text-white">Search</Text>
          </Pressable>
        </View>

        {loading && <Text className="mt-4 text-muted">Searching...</Text>}
        {error && <Text className="mt-4 text-coral">{error}</Text>}
        {results?.length === 0 && !loading && <Text className="mt-4 text-muted">No results.</Text>}

        <ScrollView className="mt-4">
          {results?.map((result) => (
            <Pressable
              key={result.id}
              onPress={() => handleSelect(result)}
              className="mb-3 flex-row items-center gap-3 rounded-2xl bg-frost/60 px-4 py-3 active:opacity-80">
              <FoodImage uri={result.imageUrl} size={48} radius={12} />
              <View className="flex-1">
                <Text className="font-semibold text-ink">
                  {result.name} <Text className="text-xs font-normal text-muted">({result.source})</Text>
                </Text>
                <Text className="mt-1 text-sm text-muted">
                  {Math.round(result.calories)} cal — P {result.protein}g / C {result.carbs}g / F{' '}
                  {result.fat}g (per 100g)
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
