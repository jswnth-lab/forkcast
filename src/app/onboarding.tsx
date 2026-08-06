import { router } from 'expo-router';
import { Flame } from 'lucide-react-native';
import { Dimensions, ImageBackground, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OnboardingHeader } from '@/components/onboarding-header';
import { SwipeToStart } from '@/components/swipe-to-start';

const TOP_PADDING = Dimensions.get('window').height * 0.02;

export default function OnboardingScreen() {
  const handleSwipeComplete = () => {
    router.replace('/onboarding-info');
  };

  return (
    <ImageBackground
      source={require('../../assets/images/onboarding.jpeg')}
      resizeMode="cover"
      style={{ flex: 1, width: '100%', height: '100%' }}>
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 24, paddingTop: TOP_PADDING, paddingBottom: 32 }}>
        <OnboardingHeader step={0} />

        <Text style={{ fontSize: 48, lineHeight: 56 }} className="mt-6 max-w-[85%] font-semibold text-ink">
          Your daily guide to{' '}
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: '#9CD129',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Flame size={22} color="#FFFFFF" fill="#FFFFFF" />
          </View>{' '}
          smarter eating.
        </Text>

        <View className="flex-1" />

        <SwipeToStart onComplete={handleSwipeComplete} />
      </SafeAreaView>
    </ImageBackground>
  );
}
