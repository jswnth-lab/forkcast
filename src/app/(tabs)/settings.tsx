import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';

export default function SettingsScreen() {
  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView className="flex-1 px-[5%] pt-[5%]">
        <AppHeader />

        <View className="flex-1 items-center justify-center">
          <Text className="text-2xl font-semibold text-ink">Settings</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
