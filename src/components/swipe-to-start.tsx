import { Check, ChevronRight } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const TRACK_HEIGHT = 64;
const THUMB_SIZE = 52;
const TRACK_PADDING = 6;
const COMPLETE_THRESHOLD = 0.82;
// How long "Welcome aboard!" stays on screen before navigating away.
const POST_ANIMATION_DELAY = 900;

type SwipeToStartProps = {
  onComplete: () => void;
};

export function SwipeToStart({ onComplete }: SwipeToStartProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const dragX = useSharedValue(0);
  const hint = useSharedValue(0);
  const textOpacity = useSharedValue(1);
  const welcomeOpacity = useSharedValue(0);
  const welcomeScale = useSharedValue(0.85);

  const maxDrag = Math.max(trackWidth - THUMB_SIZE - TRACK_PADDING * 2, 1);

  useEffect(() => {
    hint.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 550, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 550, easing: Easing.in(Easing.quad) }),
      ),
      -1,
    );
  }, [hint]);

  const finishAfterDelay = () => {
    setTimeout(onComplete, POST_ANIMATION_DELAY);
  };

  const playCompletionSequence = () => {
    textOpacity.value = withTiming(0, { duration: 200 });
    welcomeOpacity.value = withTiming(1, { duration: 300 });
    welcomeScale.value = withSequence(
      withTiming(1.08, { duration: 220, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 160 }, (finished) => {
        if (finished) runOnJS(finishAfterDelay)();
      }),
    );
  };

  const pan = Gesture.Pan()
    .onChange((event) => {
      const next = dragX.value + event.changeX;
      dragX.value = Math.min(Math.max(next, 0), maxDrag);
    })
    .onEnd(() => {
      if (dragX.value / maxDrag > COMPLETE_THRESHOLD) {
        dragX.value = withTiming(maxDrag, { duration: 200 });
        runOnJS(playCompletionSequence)();
      } else {
        dragX.value = withSpring(0, { damping: 18, stiffness: 200 });
      }
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dragX.value + hint.value * (1 - dragX.value / maxDrag) }],
  }));

  // Fill grows left-to-right from the track's true left edge, trailing just
  // behind the thumb — starts at 0 width (fully white track) and only
  // appears once the user starts dragging, instead of showing green before
  // any swipe happens or leaving a white sliver at the rounded left edge.
  const fillStyle = useAnimatedStyle(() => ({
    width: dragX.value > 0 ? dragX.value + TRACK_PADDING : 0,
  }));

  const checkmarkStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(dragX.value / maxDrag, [0, 1], ['#E4E6E8', '#9CD129']),
  }));

  const getStartedStyle = useAnimatedStyle(() => ({ opacity: textOpacity.value }));
  const welcomeStyle = useAnimatedStyle(() => ({
    opacity: welcomeOpacity.value,
    transform: [{ scale: welcomeScale.value }],
  }));

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      style={{
        width: '100%',
        height: TRACK_HEIGHT,
        borderRadius: TRACK_HEIGHT / 2,
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        shadowColor: '#2C2F36',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 3,
      }}>
      <Animated.View
        pointerEvents="none"
        style={[
          fillStyle,
          {
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            backgroundColor: '#9CD129',
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.Text
          style={[getStartedStyle, { position: 'absolute', fontSize: 16, fontWeight: '600', color: '#2C2F36' }]}>
          Get Started
        </Animated.Text>
        <Animated.Text style={[welcomeStyle, { fontSize: 16, fontWeight: '600', color: '#2C2F36' }]}>
          Welcome aboard!
        </Animated.Text>
      </View>

      <Animated.View
        style={[
          checkmarkStyle,
          {
            position: 'absolute',
            right: TRACK_PADDING,
            top: TRACK_PADDING,
            width: THUMB_SIZE,
            height: THUMB_SIZE,
            borderRadius: THUMB_SIZE / 2,
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}>
        <Check size={20} color="#2C2F36" />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            thumbStyle,
            {
              position: 'absolute',
              left: TRACK_PADDING,
              top: TRACK_PADDING,
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: THUMB_SIZE / 2,
              aspectRatio: 1,
              flexGrow: 0,
              flexShrink: 0,
              alignSelf: 'flex-start',
              backgroundColor: '#9CD129',
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          <ChevronRight size={22} color="#FFFFFF" />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
