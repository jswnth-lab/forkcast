import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const TRACK_HEIGHT = 6;
const THUMB_SIZE = 26;

type SliderProps = {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export function Slider({ value, min, max, onChange }: SliderProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const thumbX = useSharedValue(0);
  const dragStartX = useSharedValue(0);

  const maxX = Math.max(trackWidth - THUMB_SIZE, 1);

  // Keep the thumb in sync when `value` changes from outside the gesture
  // (e.g. the unit toggle recalculating the underlying value).
  useEffect(() => {
    const ratio = (value - min) / (max - min);
    thumbX.value = withTiming(ratio * maxX, { duration: 150 });
  }, [value, min, max, maxX, thumbX]);

  const commitValue = (x: number) => {
    const ratio = x / maxX;
    const next = min + ratio * (max - min);
    onChange(Math.round(next));
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      dragStartX.value = thumbX.value;
    })
    .onUpdate((event) => {
      const next = Math.min(Math.max(dragStartX.value + event.translationX, 0), maxX);
      thumbX.value = next;
      runOnJS(commitValue)(next);
    });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: thumbX.value + THUMB_SIZE / 2,
  }));

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      style={{ height: THUMB_SIZE, justifyContent: 'center' }}>
      <View
        style={{
          height: TRACK_HEIGHT,
          borderRadius: TRACK_HEIGHT / 2,
          backgroundColor: '#E4E6E8',
          overflow: 'hidden',
        }}>
        <Animated.View
          pointerEvents="none"
          style={[fillStyle, { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#9CD129' }]}
        />
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            thumbStyle,
            {
              position: 'absolute',
              left: 0,
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: THUMB_SIZE / 2,
              aspectRatio: 1,
              flexGrow: 0,
              flexShrink: 0,
              alignSelf: 'flex-start',
              backgroundColor: '#9CD129',
              borderWidth: 3,
              borderColor: '#FFFFFF',
            },
          ]}
        />
      </GestureDetector>
    </View>
  );
}
