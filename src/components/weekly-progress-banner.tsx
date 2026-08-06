import { Zap } from 'lucide-react-native';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const DAYS_TARGET = 7;

const SIZE = 88;
const STROKE_WIDTH = 8;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function BannerShell({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{ backgroundColor: '#D6F3A1' }}
      className="w-[90%] max-w-full min-h-[120px] self-center flex-row items-center justify-between rounded-3xl px-6 py-6">
      {children}
    </View>
  );
}

// A single left-to-right glow sweep, reused (clipped to different shapes) by
// every skeleton element so the whole banner shimmers in sync.
function ShimmerSweep({
  sweep,
  width,
  height,
  borderRadius,
}: {
  sweep: SharedValue<number>;
  width: number;
  height: number;
  borderRadius: number;
}) {
  const glowWidth = width * 0.5;

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(sweep.value, [0, 1], [-glowWidth, width]) }],
  }));

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', width, height, borderRadius, overflow: 'hidden' }}>
      <Animated.View
        style={[{ position: 'absolute', top: 0, bottom: 0, width: glowWidth }, style]}
        className="bg-white/50"
      />
    </View>
  );
}

function SkeletonBar({ sweep, width, height }: { sweep: SharedValue<number>; width: number; height: number }) {
  return (
    <View style={{ width, height, borderRadius: height / 2 }} className="overflow-hidden bg-muted/40">
      <ShimmerSweep sweep={sweep} width={width} height={height} borderRadius={height / 2} />
    </View>
  );
}

function WeeklyProgressSkeleton() {
  const sweep = useSharedValue(0);

  useEffect(() => {
    sweep.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1);
  }, [sweep]);

  return (
    <BannerShell>
      <View style={{ gap: 10 }}>
        <SkeletonBar sweep={sweep} width={112} height={16} />
        <SkeletonBar sweep={sweep} width={176} height={20} />
      </View>

      <View
        style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: STROKE_WIDTH }}
        className="overflow-hidden border-muted/40 bg-transparent">
        <ShimmerSweep sweep={sweep} width={SIZE} height={SIZE} borderRadius={SIZE / 2} />
      </View>
    </BannerShell>
  );
}

function WeeklyProgressContent({ daysElapsed }: { daysElapsed: number }) {
  const progress = useSharedValue(0);

  // Starts fresh from 0 every time this content actually mounts (i.e. once
  // loading finishes), so the sweep is visible instead of finishing off-screen
  // during the data fetch / navigation transition.
  useEffect(() => {
    progress.value = withTiming(daysElapsed / DAYS_TARGET, {
      duration: 1400,
      easing: Easing.out(Easing.cubic),
    });
  }, [daysElapsed, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <BannerShell>
      <View>
        <View className="flex-row items-center gap-1">
          <Zap size={14} color="#2C2F36" />
          <Text className="text-xs text-ink/70">Daily intake</Text>
        </View>
        <Text className="mt-1 text-base font-semibold text-ink">Your Weekly Progress</Text>
      </View>

      <View style={{ width: SIZE, height: SIZE }} className="items-center justify-center">
        <Svg width={SIZE} height={SIZE} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="#F6F6F6"
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
          <AnimatedCircle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="#9CD129"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedProps}
          />
        </Svg>

        <Text className="text-lg font-semibold text-ink">{daysElapsed}</Text>
        <Text className="text-xs text-ink/70">days</Text>
      </View>
    </BannerShell>
  );
}

export function WeeklyProgressBanner({
  loading = false,
  daysElapsed = 0,
}: {
  loading?: boolean;
  daysElapsed?: number;
}) {
  return loading ? <WeeklyProgressSkeleton /> : <WeeklyProgressContent daysElapsed={daysElapsed} />;
}
