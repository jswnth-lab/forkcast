import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { Calendar } from '@/components/calendar';
import { MealCard } from '@/components/meal-card';
import { Stats } from '@/components/stats';
import { WeeklyProgressBanner } from '@/components/weekly-progress-banner';
import { BottomTabInset } from '@/constants/theme';
import { getGoals } from '@/lib/goals';
import {
  getDailyTotals,
  getDaysLoggedThisWeek,
  getLogsForDate,
  type DailyTotals,
  type LogWithFood,
} from '@/lib/logs';
import { assignMealComments } from '@/lib/meal-comments';

// Default daily calorie target used until real goals exist (e.g. before
// onboarding has run) — split across meals as roughly breakfast 25% /
// lunch 35% / dinner 30% / snacks 10%.
const DEFAULT_DAILY_CALORIE_TARGET = 2000;
const DEFAULT_STEP_GOAL = 9000;
const MEAL_SHARE = { Breakfast: 0.25, Lunch: 0.35, Dinner: 0.3, Snacks: 0.1 } as const;

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export default function TodayScreen() {
  const [logs, setLogs] = useState<LogWithFood[] | null>(null);
  const [totals, setTotals] = useState<DailyTotals | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState(DEFAULT_DAILY_CALORIE_TARGET);
  const [stepGoal, setStepGoal] = useState(DEFAULT_STEP_GOAL);
  const [daysLoggedThisWeek, setDaysLoggedThisWeek] = useState(0);

  // Refetches every time this screen gains focus (tab switch, or returning
  // from Food Detail after saving a log) so it always reflects the current
  // SQLite state rather than whatever it looked like on first mount.
  useFocusEffect(
    useCallback(() => {
      const today = getTodayDate();
      Promise.all([getLogsForDate(today), getDailyTotals(today), getGoals(), getDaysLoggedThisWeek(today)])
        .then(([logsResult, totalsResult, goals, weekDays]) => {
          setLogs(logsResult);
          setTotals(totalsResult);
          if (goals) {
            setDailyCalorieTarget(goals.dailyCalorieTarget);
            setStepGoal(goals.stepGoal ?? DEFAULT_STEP_GOAL);
          }
          setDaysLoggedThisWeek(weekDays);
          setError(null);
        })
        .catch((err) => setError(String(err)));
    }, []),
  );

  const mealBudgets = useMemo(
    () => ({
      Breakfast: Math.round(dailyCalorieTarget * MEAL_SHARE.Breakfast),
      Lunch: Math.round(dailyCalorieTarget * MEAL_SHARE.Lunch),
      Dinner: Math.round(dailyCalorieTarget * MEAL_SHARE.Dinner),
      Snacks: Math.round(dailyCalorieTarget * MEAL_SHARE.Snacks),
    }),
    [dailyCalorieTarget],
  );

  const caloriesByMeal = useMemo(() => {
    const totalsByMeal: Record<'breakfast' | 'lunch' | 'dinner' | 'snack', number> = {
      breakfast: 0,
      lunch: 0,
      dinner: 0,
      snack: 0,
    };
    for (const log of logs ?? []) {
      totalsByMeal[log.meal_type] += log.calories * log.quantity;
    }
    return totalsByMeal;
  }, [logs]);

  const mealComments = useMemo(
    () =>
      assignMealComments([
        { label: 'Breakfast', calories: caloriesByMeal.breakfast, budget: mealBudgets.Breakfast },
        { label: 'Lunch', calories: caloriesByMeal.lunch, budget: mealBudgets.Lunch },
        { label: 'Dinner', calories: caloriesByMeal.dinner, budget: mealBudgets.Dinner },
        { label: 'Snacks', calories: caloriesByMeal.snack, budget: mealBudgets.Snacks },
      ]),
    [caloriesByMeal, mealBudgets],
  );

  const isLoading = totals === null && !error;

  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView className="flex-1 px-[5%] pt-[5%]">
        <AppHeader />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: BottomTabInset + 80 }}
          showsVerticalScrollIndicator={false}>
          <View className="mt-4">
            <WeeklyProgressBanner loading={isLoading} daysElapsed={daysLoggedThisWeek} />
          </View>

          <Stats loading={isLoading} stepGoal={stepGoal} />

          <Calendar loading={isLoading} />

          <MealCard
            label="Breakfast"
            calories={caloriesByMeal.breakfast}
            budget={mealBudgets.Breakfast}
            comment={mealComments.Breakfast}
            loading={isLoading}
          />
          <MealCard
            label="Lunch"
            calories={caloriesByMeal.lunch}
            budget={mealBudgets.Lunch}
            comment={mealComments.Lunch}
            loading={isLoading}
          />
          <MealCard
            label="Dinner"
            calories={caloriesByMeal.dinner}
            budget={mealBudgets.Dinner}
            comment={mealComments.Dinner}
            loading={isLoading}
          />
          <MealCard
            label="Snacks"
            calories={caloriesByMeal.snack}
            budget={mealBudgets.Snacks}
            comment={mealComments.Snacks}
            loading={isLoading}
          />

          {error && <Text className="mt-4 text-coral">Error: {error}</Text>}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
