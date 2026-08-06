import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FoodImage } from '@/components/food-image';
import { insertFood, type FoodSource } from '@/lib/foods';
import { insertLog, type MealType } from '@/lib/logs';

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

// Search results (Open Food Facts / USDA) report nutrients per 100g. We
// treat "100g" as this food's one serving, so quantity logged = grams / 100.
export default function FoodDetailScreen() {
  const params = useLocalSearchParams<{
    name: string;
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
    source: string;
    barcode?: string;
    imageUrl?: string;
  }>();

  const caloriesPer100 = Number(params.calories);
  const proteinPer100 = Number(params.protein);
  const carbsPer100 = Number(params.carbs);
  const fatPer100 = Number(params.fat);

  const [grams, setGrams] = useState('100');
  const [mealType, setMealType] = useState<MealType>('snack');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gramsNumber = Number(grams) || 0;
  const multiplier = gramsNumber / 100;

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const foodId = await insertFood({
        name: params.name,
        calories: caloriesPer100,
        protein: proteinPer100,
        carbs: carbsPer100,
        fat: fatPer100,
        source: params.source as FoodSource,
        barcode: params.barcode || null,
      });
      await insertLog({ foodId, quantity: multiplier, mealType });
      router.back();
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView className="flex-1 px-[5%] pt-[10%]">
        <View className="items-center">
          <FoodImage uri={params.imageUrl || null} size={140} radius={24} />
        </View>

        <Text className="mt-4 text-2xl font-semibold text-ink">{params.name}</Text>
        <Text className="mt-1 text-sm text-muted">Source: {params.source}</Text>

        <View className="mt-4 rounded-2xl bg-frost/60 px-4 py-3">
          <Text className="font-semibold text-ink">Per 100g</Text>
          <Text className="mt-1 text-muted">{caloriesPer100} cal</Text>
          <Text className="text-muted">Protein: {proteinPer100}g</Text>
          <Text className="text-muted">Carbs: {carbsPer100}g</Text>
          <Text className="text-muted">Fat: {fatPer100}g</Text>
        </View>

        <Text className="mt-4 font-semibold text-ink">Quantity (grams)</Text>
        <TextInput
          value={grams}
          onChangeText={setGrams}
          keyboardType="numeric"
          className="mt-1 w-32 rounded-2xl bg-frost/60 px-4 py-3 text-ink"
        />

        <View className="mt-4 rounded-2xl bg-mint/50 px-4 py-3">
          <Text className="font-semibold text-ink">This serving</Text>
          <Text className="mt-1 text-ink">{Math.round(caloriesPer100 * multiplier)} cal</Text>
          <Text className="text-ink">Protein: {(proteinPer100 * multiplier).toFixed(1)}g</Text>
          <Text className="text-ink">Carbs: {(carbsPer100 * multiplier).toFixed(1)}g</Text>
          <Text className="text-ink">Fat: {(fatPer100 * multiplier).toFixed(1)}g</Text>
        </View>

        <Text className="mt-4 font-semibold text-ink">Meal</Text>
        <View className="mt-1 flex-row gap-2">
          {MEAL_TYPES.map((type) => (
            <Pressable
              key={type}
              onPress={() => setMealType(type)}
              className={`rounded-full px-4 py-2 ${mealType === type ? 'bg-sky' : 'bg-frost/60'}`}>
              <Text className={mealType === type ? 'text-white' : 'text-ink'}>{type}</Text>
            </Pressable>
          ))}
        </View>

        {error && <Text className="mt-4 text-coral">{error}</Text>}

        <Pressable
          onPress={handleSave}
          disabled={saving || gramsNumber <= 0}
          className="mt-6 items-center rounded-full bg-sky px-6 py-4 active:opacity-80"
          style={{ opacity: saving || gramsNumber <= 0 ? 0.5 : 1 }}>
          <Text className="font-semibold text-white">{saving ? 'Saving...' : 'Save'}</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
