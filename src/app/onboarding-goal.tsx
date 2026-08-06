import { router } from 'expo-router';
import { Activity, Flame, Footprints, TrendingDown, TrendingUp } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Confetti } from '@/components/confetti';
import { OnboardingHeader } from '@/components/onboarding-header';
import { saveGoals } from '@/lib/goals';
import { calculateBmi, calculateDailyCalorieTarget, calculateStepGoal, getBmiCategory, type GoalType } from '@/lib/health';
import { getUserInfo, saveUserGoalType } from '@/lib/info';
import { setOnboardingComplete } from '@/lib/settings';

const TOP_PADDING = Dimensions.get('window').height * 0.02;

const GOAL_OPTIONS: { value: GoalType; label: string; description: string; icon: typeof TrendingDown }[] = [
  { value: 'cut', label: 'Cut', description: 'Lose weight', icon: TrendingDown },
  { value: 'gain', label: 'Gain', description: 'Gain weight', icon: TrendingUp },
  { value: 'maintain', label: 'Maintain', description: 'Stay the same', icon: Flame },
];

const BMI_CATEGORY_LABEL = {
  underweight: 'Underweight',
  normal: 'Normal',
  overweight: 'Overweight',
  obese: 'Obese',
} as const;

export default function OnboardingGoalScreen() {
  const [profile, setProfile] = useState<{ age: number; weight: number; height: number } | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [saving, setSaving] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    getUserInfo().then((info) => {
      if (info?.age && info.weight && info.height) {
        setProfile({ age: info.age, weight: info.weight, height: info.height });
      }
    });
  }, []);

  if (!profile) {
    return (
      <View className="flex-1 items-center justify-center bg-cloud">
        <ActivityIndicator color="#5FA8E0" />
      </View>
    );
  }

  const bmi = calculateBmi(profile.weight, profile.height);
  const bmiCategory = getBmiCategory(bmi);
  const calorieTarget = goal
    ? calculateDailyCalorieTarget(profile.weight, profile.height, profile.age, goal)
    : null;
  const stepGoal = calculateStepGoal(bmi);

  const handleFinish = async () => {
    if (!goal || saving) return;
    setSaving(true);
    try {
      await saveUserGoalType(goal);
      await saveGoals({
        dailyCalorieTarget: calculateDailyCalorieTarget(profile.weight, profile.height, profile.age, goal),
        stepGoal,
      });
      await setOnboardingComplete();
      setCelebrating(true);
    } finally {
      setSaving(false);
    }
  };

  const handleCelebrationDone = () => {
    router.replace('/(tabs)');
  };

  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 24, paddingTop: TOP_PADDING, paddingBottom: 32 }}>
        <OnboardingHeader step={2} />

        <Text style={{ fontSize: 34, lineHeight: 40 }} className="mt-6 font-semibold text-ink">
          What's your goal?
        </Text>
        <Text className="mt-2 text-base text-muted">This shapes your daily calorie target.</Text>

        <View className="mt-6 flex-row gap-3">
          {GOAL_OPTIONS.map((option) => {
            const active = goal === option.value;
            const Icon = option.icon;
            return (
              <Pressable
                key={option.value}
                onPress={() => setGoal(option.value)}
                style={{
                  borderWidth: 1.5,
                  borderColor: active ? '#9CD129' : '#5FA8E0',
                  backgroundColor: active ? '#9CD129' : '#FFFFFF',
                }}
                className="flex-1 items-center rounded-2xl px-2 py-4 active:opacity-80">
                <Icon size={22} color={active ? '#FFFFFF' : '#2C2F36'} />
                <Text className={`mt-2 font-semibold ${active ? 'text-white' : 'text-ink'}`}>{option.label}</Text>
                <Text className={`mt-0.5 text-center text-xs ${active ? 'text-white/80' : 'text-muted'}`}>
                  {option.description}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {goal && (
          <View
            style={{
              shadowColor: '#2C2F36',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 16,
              elevation: 3,
              paddingHorizontal: 24,
              paddingTop: 28,
              paddingBottom: 28,
            }}
            className="mt-6 rounded-3xl bg-white">
            <Text className="text-sm font-semibold uppercase tracking-wide text-muted">Your results</Text>

            <View className="mt-4 flex-row items-center justify-between border-b border-frost py-3">
              <View className="flex-row items-center gap-3">
                <View style={{ backgroundColor: '#EEF2F1' }} className="h-9 w-9 items-center justify-center rounded-full">
                  <Activity size={18} color="#5FA8E0" />
                </View>
                <Text className="text-base text-ink">BMI</Text>
              </View>
              <Text className="text-base font-semibold text-ink">
                {bmi.toFixed(1)} <Text className="text-sm font-normal text-muted">({BMI_CATEGORY_LABEL[bmiCategory]})</Text>
              </Text>
            </View>

            <View className="flex-row items-center justify-between border-b border-frost py-3">
              <View className="flex-row items-center gap-3">
                <View style={{ backgroundColor: '#FFE3BF' }} className="h-9 w-9 items-center justify-center rounded-full">
                  <Flame size={18} color="#FF9900" fill="#FF9900" />
                </View>
                <Text className="text-base text-ink">Daily calories</Text>
              </View>
              <Text className="text-base font-semibold text-ink">{calorieTarget?.toLocaleString()} kcal</Text>
            </View>

            <View className="flex-row items-center justify-between pt-3">
              <View className="flex-row items-center gap-3">
                <View style={{ backgroundColor: '#EEF2F1' }} className="h-9 w-9 items-center justify-center rounded-full">
                  <Footprints size={18} color="#FF9900" fill="#FF9900" />
                </View>
                <Text className="text-base text-ink">Daily steps</Text>
              </View>
              <Text className="text-base font-semibold text-ink">{stepGoal.toLocaleString()}</Text>
            </View>
          </View>
        )}

        <View className="flex-1" />

        <Pressable
          onPress={handleFinish}
          disabled={!goal || saving || celebrating}
          className="w-full items-center rounded-full bg-sky py-4 active:opacity-80"
          style={{ opacity: !goal || saving || celebrating ? 0.5 : 1 }}>
          <Text className="text-lg font-semibold text-white">
            {saving ? 'Setting up...' : 'Start your journey'}
          </Text>
        </Pressable>
      </SafeAreaView>

      {celebrating && <Confetti onDone={handleCelebrationDone} />}
    </View>
  );
}
