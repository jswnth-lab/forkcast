import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

// Drives a single left-to-right glow sweep, shared by every skeleton element
// on screen so they all shimmer in sync.
export function useShimmerSweep() {
  const sweep = useSharedValue(0);

  useEffect(() => {
    sweep.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1);
  }, [sweep]);

  return sweep;
}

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
    <View pointerEvents="none" style={{ position: 'absolute', width, height, borderRadius, overflow: 'hidden' }}>
      <Animated.View
        style={[{ position: 'absolute', top: 0, bottom: 0, width: glowWidth }, style]}
        className="bg-white/50"
      />
    </View>
  );
}

// A grey line matching a text element's footprint, with the shimmer clipped
// to its pill shape.
export function SkeletonLine({
  sweep,
  width,
  height = 14,
}: {
  sweep: SharedValue<number>;
  width: number | `${number}%`;
  height?: number;
}) {
  return (
    <View style={{ width, height, borderRadius: height / 2 }} className="overflow-hidden bg-muted/40">
      <ShimmerSweep sweep={sweep} width={typeof width === 'number' ? width : 200} height={height} borderRadius={height / 2} />
    </View>
  );
}

// A grey rounded block (circle, square, or any custom radius) for skeleton
// icon backgrounds / avatar placeholders — icons themselves are omitted while
// loading, just the shimmering shape remains.
export function SkeletonBlock({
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
  return (
    <View style={{ width, height, borderRadius }} className="overflow-hidden bg-muted/40">
      <ShimmerSweep sweep={sweep} width={width} height={height} borderRadius={borderRadius} />
    </View>
  );
}

export { ShimmerSweep };
