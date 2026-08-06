import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Dimensions, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OnboardingHeader } from '@/components/onboarding-header';
import { Slider } from '@/components/slider';
import { Stepper } from '@/components/stepper';
import { UnitToggle } from '@/components/unit-toggle';
import { saveUserInfo } from '@/lib/info';

const TOP_PADDING = Dimensions.get('window').height * 0.02;

type WeightUnit = 'kg' | 'lb';
type HeightUnit = 'cm' | 'ft';

const KG_TO_LB = 2.20462;
const CM_TO_FT = 0.0328084;

function formatHeight(cm: number, unit: HeightUnit) {
  if (unit === 'cm') return `${cm} cm`;
  const totalInches = cm * (CM_TO_FT * 12);
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return `${feet}'${inches}"`;
}

function GreenSubmitButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{ position: 'absolute', right: 8, opacity: disabled ? 0.5 : 1, backgroundColor: '#9CD129' }}
      className="h-10 w-10 items-center justify-center rounded-full active:opacity-80">
      <ChevronRight size={20} color="#FFFFFF" />
    </Pressable>
  );
}

export default function OnboardingInfoScreen() {
  const [name, setName] = useState('');
  const [nameSubmitted, setNameSubmitted] = useState(false);

  const [age, setAge] = useState(25);
  const [ageSubmitted, setAgeSubmitted] = useState(false);

  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  const [weightKg, setWeightKg] = useState(70);
  const [weightSubmitted, setWeightSubmitted] = useState(false);

  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
  const [heightCm, setHeightCm] = useState(170);
  const [heightText, setHeightText] = useState(String(170));

  const [saving, setSaving] = useState(false);

  // Keep the typed field in sync with the slider / unit toggle.
  useEffect(() => {
    setHeightText(heightUnit === 'cm' ? String(heightCm) : (heightCm * CM_TO_FT).toFixed(1));
  }, [heightCm, heightUnit]);

  const commitHeightText = () => {
    const parsed = Number(heightText);
    if (!Number.isFinite(parsed)) {
      setHeightText(heightUnit === 'cm' ? String(heightCm) : (heightCm * CM_TO_FT).toFixed(1));
      return;
    }
    const cm = heightUnit === 'cm' ? parsed : parsed / CM_TO_FT;
    setHeightCm(Math.min(220, Math.max(120, Math.round(cm))));
  };

  const displayedWeight = weightUnit === 'kg' ? weightKg : Math.round(weightKg * KG_TO_LB);

  const handleWeightChange = (displayValue: number) => {
    setWeightKg(weightUnit === 'kg' ? displayValue : Math.round(displayValue / KG_TO_LB));
  };

  const handleFinish = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await saveUserInfo({ name: name.trim(), age, weight: weightKg, height: heightCm });
      router.replace('/onboarding-goal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 24, paddingTop: TOP_PADDING, paddingBottom: 32 }}>
        <OnboardingHeader step={1} />

        <Text style={{ fontSize: 34, lineHeight: 40 }} className="mt-6 font-semibold text-ink">
          A little about you
        </Text>
        <Text className="mt-2 text-base text-muted">
          We'll use this to personalize your daily goals. You can always change it later.
        </Text>

        <ScrollView className="mt-2 flex-1" showsVerticalScrollIndicator={false}>
          <Text className="mt-4 text-lg font-semibold text-ink">What should we call you?</Text>
          <View className="mt-2 flex-row items-center">
            <TextInput
              value={name}
              editable={!nameSubmitted}
              onChangeText={setName}
              onSubmitEditing={() => name.trim() && setNameSubmitted(true)}
              placeholder="Your name"
              placeholderTextColor="#8A8F98"
              style={{ fontSize: 18, borderWidth: 1.5, borderColor: '#5FA8E0', paddingRight: 56 }}
              className="flex-1 rounded-2xl bg-frost/90 px-4 py-4 text-ink"
            />
            <GreenSubmitButton disabled={!name.trim()} onPress={() => setNameSubmitted(true)} />
          </View>

          {nameSubmitted && (
            <>
              <Text className="mt-6 text-lg font-semibold text-ink">How old are you?</Text>
              <View className="mt-2 flex-row items-center">
                <View className="flex-1">
                  <Stepper value={age} onChange={setAge} min={10} max={100} suffix="yrs" />
                </View>
                {!ageSubmitted && (
                  <Pressable
                    onPress={() => setAgeSubmitted(true)}
                    style={{ marginLeft: 8, backgroundColor: '#9CD129' }}
                    className="h-11 w-11 items-center justify-center rounded-full active:opacity-80">
                    <ChevronRight size={20} color="#FFFFFF" />
                  </Pressable>
                )}
              </View>
            </>
          )}

          {ageSubmitted && (
            <>
              <View className="mt-6 flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-ink">What's your weight?</Text>
                <UnitToggle options={['kg', 'lb'] as const} value={weightUnit} onChange={setWeightUnit} />
              </View>
              <View className="mt-2 flex-row items-center">
                <View className="flex-1">
                  <Stepper
                    value={displayedWeight}
                    onChange={handleWeightChange}
                    min={weightUnit === 'kg' ? 30 : 66}
                    max={weightUnit === 'kg' ? 200 : 440}
                    suffix={weightUnit}
                  />
                </View>
                {!weightSubmitted && (
                  <Pressable
                    onPress={() => setWeightSubmitted(true)}
                    style={{ marginLeft: 8, backgroundColor: '#9CD129' }}
                    className="h-11 w-11 items-center justify-center rounded-full active:opacity-80">
                    <ChevronRight size={20} color="#FFFFFF" />
                  </Pressable>
                )}
              </View>
            </>
          )}

          {weightSubmitted && (
            <>
              <View className="mt-6 flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-ink">What's your height?</Text>
                <UnitToggle options={['cm', 'ft'] as const} value={heightUnit} onChange={setHeightUnit} />
              </View>

              <View style={{ borderWidth: 1.5, borderColor: '#5FA8E0' }} className="mt-2 rounded-2xl bg-frost/90 px-4 py-4">
                <View className="flex-row items-center justify-center">
                  <TextInput
                    value={heightText}
                    onChangeText={setHeightText}
                    onBlur={commitHeightText}
                    onSubmitEditing={commitHeightText}
                    keyboardType="decimal-pad"
                    style={{ fontSize: 22, fontWeight: '600', color: '#2C2F36', minWidth: 50, textAlign: 'center', padding: 0 }}
                  />
                  <Text className="ml-1 text-base font-normal text-muted">{heightUnit}</Text>
                </View>
                {heightUnit === 'ft' && (
                  <Text className="mt-1 text-center text-xs text-muted">{formatHeight(heightCm, 'ft')}</Text>
                )}
                <View className="mt-4">
                  <Slider value={heightCm} min={120} max={220} onChange={setHeightCm} />
                </View>
              </View>

              <Pressable
                onPress={handleFinish}
                disabled={saving}
                className="mt-6 w-full items-center rounded-full bg-sky py-4 active:opacity-80"
                style={{ opacity: saving ? 0.6 : 1 }}>
                <Text className="text-lg font-semibold text-white">{saving ? 'Saving...' : 'Continue'}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
