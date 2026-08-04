import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView className="flex-1 items-center justify-center gap-8 px-6">
        <View className="w-full max-w-sm items-center gap-3 rounded-3xl bg-frost/60 px-8 py-12">
          <Text className="text-4xl font-semibold text-ink">Forkcast</Text>
          <Text className="text-center text-base text-muted">
            Effortless calorie tracking, right on your phone.
          </Text>
        </View>

        <Pressable className="w-full max-w-sm items-center rounded-full bg-sky px-6 py-4 active:opacity-80">
          <Text className="text-base font-semibold text-white">Get started</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
