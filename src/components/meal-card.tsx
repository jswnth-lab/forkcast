import { router } from 'expo-router';
import { Flame, Plus } from 'lucide-react-native';
import { Dimensions, Pressable, Text, View } from 'react-native';

import { SkeletonBlock, SkeletonLine, useShimmerSweep } from '@/components/skeleton';

const SECTION_HEIGHT = Dimensions.get('window').height * 0.07;
const BUTTON_SIZE = SECTION_HEIGHT * 0.8;

function MealCardShell({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{ minHeight: SECTION_HEIGHT }}
      className="mt-4 w-[90%] max-w-full self-center justify-center rounded-3xl bg-white px-5 py-3">
      {children}
    </View>
  );
}

function MealCardSkeleton({ label }: { label: string }) {
  const sweep = useShimmerSweep();
  const labelWidth = Math.max(60, label.length * 11);

  return (
    <MealCardShell>
      <View className="flex-row items-center justify-between">
        <SkeletonLine sweep={sweep} width={labelWidth} height={20} />
        <SkeletonBlock sweep={sweep} width={BUTTON_SIZE} height={BUTTON_SIZE} borderRadius={BUTTON_SIZE / 2} />
      </View>

      <View className="mt-2 flex-row items-center gap-2">
        <SkeletonBlock sweep={sweep} width={40} height={40} borderRadius={20} />
        <SkeletonLine sweep={sweep} width={90} height={18} />
      </View>
    </MealCardShell>
  );
}

type MealCardProps = {
  label: string;
  calories: number;
  budget?: number;
  comment?: string;
  loading?: boolean;
};

function MealCardContent({ label, calories, budget = 500, comment }: MealCardProps) {
  return (
    <MealCardShell>
      <View className="flex-row items-center justify-between">
        <Text className="text-xl font-semibold text-ink">{label}</Text>

        <Pressable
          onPress={() => router.push('/(tabs)/search')}
          style={{ height: BUTTON_SIZE, width: BUTTON_SIZE, backgroundColor: '#F2F2F2' }}
          className="items-center justify-center self-center rounded-full active:opacity-80">
          <Plus size={Math.round(BUTTON_SIZE * 0.55)} color="#2C2F36" />
        </Pressable>
      </View>

      <View className="mt-2 flex-row items-center gap-2">
        <View style={{ backgroundColor: '#FFE3BF' }} className="h-10 w-10 items-center justify-center rounded-full">
          <Flame size={20} color="#FF9900" fill="#FF9900" />
        </View>

        <Text className="text-lg font-semibold text-ink">
          {Math.round(calories)}
          <Text className="text-sm font-normal text-muted"> / {budget} kcal</Text>
        </Text>

        {comment && (
          <Text className="flex-1 text-right text-xs text-muted" numberOfLines={1}>
            {comment}
          </Text>
        )}
      </View>
    </MealCardShell>
  );
}

export function MealCard({ loading = false, ...props }: MealCardProps) {
  return loading ? <MealCardSkeleton label={props.label} /> : <MealCardContent {...props} />;
}
