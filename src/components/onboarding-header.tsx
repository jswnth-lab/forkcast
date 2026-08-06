import { Text, View } from 'react-native';

import { Logo } from '@/components/logo';

const TOTAL_STEPS = 3;

export function OnboardingHeader({ step }: { step: number }) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-3">
        <Logo size={36} />
        <Text className="text-2xl font-semibold text-ink">Forkcast</Text>
      </View>

      <View className="flex-row items-center gap-2">
        {Array.from({ length: TOTAL_STEPS }, (_, index) => {
          const active = index === step;
          return (
            <View
              key={index}
              style={{
                backgroundColor: active ? '#9CD129' : '#8A8F98',
                opacity: active ? 1 : 0.4,
                width: active ? 28 : 14,
                height: 4,
                borderRadius: 2,
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
