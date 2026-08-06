import { GlassView } from 'expo-glass-effect';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Sun, PlusCircle, Search, ScanBarcode, TrendingUp, Settings, type LucideIcon } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View, StyleSheet, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type AnimatedStyle,
} from 'react-native-reanimated';

import { MaxContentWidth, Spacing } from '@/constants/theme';

const ICON_COLOR_ACTIVE = '#FFFFFF';
const ICON_COLOR_INACTIVE = 'rgba(255,255,255,0.55)';

const TABS: {
  name: string;
  href: '/' | '/log' | '/search' | '/scan' | '/history' | '/settings';
  icon: LucideIcon;
}[] = [
  { name: 'today', href: '/', icon: Sun },
  { name: 'log', href: '/log', icon: PlusCircle },
  { name: 'search', href: '/search', icon: Search },
  { name: 'scan', href: '/scan', icon: ScanBarcode },
  { name: 'history', href: '/history', icon: TrendingUp },
  { name: 'settings', href: '/settings', icon: Settings },
];

const SPRING_CONFIG = { damping: 18, stiffness: 220, mass: 0.6 };

const AnimatedGlassView = Animated.createAnimatedComponent(GlassView);

type TabRect = { x: number; width: number };

export default function AppTabs() {
  const [rects, setRects] = useState<Partial<Record<string, TabRect>>>({});
  const [focusedName, setFocusedName] = useState<string | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const activeName = hoveredName ?? focusedName;
  const activeRect = activeName ? rects[activeName] : undefined;

  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const indicatorOpacity = useSharedValue(0);

  useEffect(() => {
    if (activeRect) {
      indicatorX.value = withSpring(activeRect.x, SPRING_CONFIG);
      indicatorWidth.value = withSpring(activeRect.width, SPRING_CONFIG);
      indicatorOpacity.value = withSpring(1, SPRING_CONFIG);
    } else {
      indicatorOpacity.value = withSpring(0, SPRING_CONFIG);
    }
  }, [activeRect, indicatorX, indicatorWidth, indicatorOpacity]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
    opacity: indicatorOpacity.value,
  }));

  const registerRect = useCallback((name: string, rect: TabRect) => {
    setRects((prev) => ({ ...prev, [name]: rect }));
  }, []);

  const registerFocus = useCallback((name: string, isFocused: boolean) => {
    setFocusedName((prev) => (isFocused ? name : prev === name ? null : prev));
  }, []);

  const registerHover = useCallback((name: string, isHovered: boolean) => {
    setHoveredName((prev) => (isHovered ? name : prev === name ? null : prev));
  }, []);

  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList indicatorStyle={indicatorStyle}>
          {TABS.map(({ name, href, icon }) => (
            <TabTrigger key={name} name={name} href={href} asChild>
              <TabButton
                icon={icon}
                onRect={(rect) => registerRect(name, rect)}
                onFocusChange={(isFocused) => registerFocus(name, isFocused)}
                onHoverChange={(isHovered) => registerHover(name, isHovered)}
              />
            </TabTrigger>
          ))}
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & {
  icon: LucideIcon;
  onRect: (rect: TabRect) => void;
  onFocusChange: (isFocused: boolean) => void;
  onHoverChange: (isHovered: boolean) => void;
};

function TabButton({ icon: Icon, isFocused, onRect, onFocusChange, onHoverChange, ...props }: TabButtonProps) {
  useEffect(() => {
    onFocusChange(!!isFocused);
  }, [isFocused, onFocusChange]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    onRect({ x, width });
  };

  return (
    <Pressable
      {...props}
      onLayout={handleLayout}
      onHoverIn={() => onHoverChange(true)}
      onHoverOut={() => onHoverChange(false)}
      style={styles.tabButtonView}>
      <Icon size={22} color={isFocused ? ICON_COLOR_ACTIVE : ICON_COLOR_INACTIVE} />
    </Pressable>
  );
}

function CustomTabList({
  indicatorStyle,
  ...props
}: TabListProps & { indicatorStyle: AnimatedStyle<ViewStyle> }) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <GlassView glassEffectStyle="regular" colorScheme="dark" style={styles.innerContainer}>
        <AnimatedGlassView
          glassEffectStyle="clear"
          colorScheme="dark"
          isInteractive
          style={[styles.indicator, indicatorStyle]}
        />
        {props.children}
      </GlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    bottom: Spacing.five,
    left: 0,
    right: 0,
    width: '100%',
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    maxWidth: MaxContentWidth,
    backgroundColor: 'rgba(26,28,33,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  indicator: {
    position: 'absolute',
    top: Spacing.two,
    bottom: Spacing.two,
    left: 0,
    borderRadius: Spacing.three,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  tabButtonView: {
    padding: Spacing.two,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
