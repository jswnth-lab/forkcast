import { Droplet, Footprints } from 'lucide-react-native';
import { Dimensions, Text, View } from 'react-native';

import { SkeletonBlock, SkeletonLine, useShimmerSweep } from '@/components/skeleton';

const SECTION_HEIGHT = Dimensions.get('window').height * 0.1;

// Placeholder until there's a real hydration goal input somewhere.
const WATER_GOAL_CUPS = 8;

function StatCardShell({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ minHeight: SECTION_HEIGHT }} className="w-[47%] justify-center rounded-3xl bg-white px-4 py-4">
      {children}
    </View>
  );
}

function StatsSkeleton() {
  const sweep = useShimmerSweep();

  return (
    <View className="mt-4 w-full flex-row items-center justify-between px-[5%]">
      <StatCardShell>
        <View className="flex-row items-start justify-between">
          <SkeletonLine sweep={sweep} width={72} height={14} />
          <SkeletonBlock sweep={sweep} width={36} height={36} borderRadius={18} />
        </View>
        <View className="mt-3">
          <SkeletonLine sweep={sweep} width={90} height={22} />
        </View>
      </StatCardShell>

      <StatCardShell>
        <View className="flex-row items-start justify-between">
          <SkeletonLine sweep={sweep} width={72} height={14} />
          <SkeletonBlock sweep={sweep} width={36} height={36} borderRadius={18} />
        </View>
        <View className="mt-3">
          <SkeletonLine sweep={sweep} width={90} height={22} />
        </View>
      </StatCardShell>
    </View>
  );
}

function StatsContent({ stepGoal }: { stepGoal: number }) {
  return (
    <View className="mt-4 w-full flex-row items-center justify-between px-[5%]">
      <StatCardShell>
        <View className="flex-row items-start justify-between">
          <Text style={{ width: 72 }} className="text-sm font-semibold text-ink">
            Steps to walk
          </Text>
          <View style={{ backgroundColor: '#EEF2F1' }} className="h-9 w-9 items-center justify-center rounded-full">
            <Footprints size={22} color="#FF9900" fill="#FF9900" />
          </View>
        </View>
        <Text className="mt-2 text-2xl font-semibold text-ink">{stepGoal.toLocaleString()}</Text>
      </StatCardShell>

      <StatCardShell>
        <View className="flex-row items-start justify-between">
          <Text style={{ width: 72 }} className="text-sm font-semibold text-ink">
            Drink water
          </Text>
          <View style={{ backgroundColor: '#EEF2F1' }} className="h-9 w-9 items-center justify-center rounded-full">
            <Droplet size={22} color="#5FA8E0" fill="#5FA8E0" />
          </View>
        </View>
        <Text className="mt-2 text-2xl font-semibold text-ink">{WATER_GOAL_CUPS} cups</Text>
      </StatCardShell>
    </View>
  );
}

export function Stats({ loading = false, stepGoal = 9000 }: { loading?: boolean; stepGoal?: number }) {
  return loading ? <StatsSkeleton /> : <StatsContent stepGoal={stepGoal} />;
}
