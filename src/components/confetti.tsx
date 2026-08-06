import { useEffect } from 'react';
import { Dimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PIECE_COUNT = 28;
const COLORS = ['#5FA8E0', '#9CD129', '#FFD9B3', '#FF6B6B', '#B9F0DA'];

// Deterministic pseudo-random in [0, 1), seeded by index — avoids reaching
// for a random-number dependency for a one-off celebratory effect.
function seededRandom(seed: number) {
  const x = Math.sin(seed * 999.9) * 10000;
  return x - Math.floor(x);
}

function ConfettiPiece({ progress, seed }: { progress: SharedValue<number>; seed: number }) {
  const startX = seededRandom(seed) * SCREEN_WIDTH;
  const delay = seededRandom(seed + 1) * 0.3;
  const driftAmplitude = 20 + seededRandom(seed + 2) * 40;
  const rotationDir = seededRandom(seed + 3) > 0.5 ? 1 : -1;
  const size = 6 + seededRandom(seed + 4) * 6;
  const color = COLORS[seed % COLORS.length];
  const isCircle = seededRandom(seed + 5) > 0.5;

  const style = useAnimatedStyle(() => {
    const local = Math.min(Math.max((progress.value - delay) / (1 - delay), 0), 1);
    const translateY = interpolate(local, [0, 1], [-20, SCREEN_HEIGHT + 20]);
    const translateX = startX + Math.sin(local * Math.PI * 2 + seed) * driftAmplitude;
    const opacity = interpolate(local, [0, 0.85, 1], [1, 1, 0]);

    return {
      opacity,
      transform: [
        { translateX },
        { translateY },
        { rotate: `${local * 720 * rotationDir}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        style,
        {
          position: 'absolute',
          left: 0,
          top: 0,
          width: size,
          height: size,
          borderRadius: isCircle ? size / 2 : 2,
          backgroundColor: color,
        },
      ]}
    />
  );
}

type ConfettiProps = {
  onDone: () => void;
  duration?: number;
};

export function Confetti({ onDone, duration = 1600 }: ConfettiProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration, easing: Easing.out(Easing.quad) }, (finished) => {
      if (finished) runOnJS(onDone)();
    });
  }, [duration, onDone, progress]);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {Array.from({ length: PIECE_COUNT }, (_, i) => (
        <ConfettiPiece key={i} progress={progress} seed={i} />
      ))}
    </View>
  );
}
