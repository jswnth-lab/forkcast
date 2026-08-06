import { router } from 'expo-router';
import { Bell, CalendarDays, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { getUserInfo } from '@/lib/info';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function AppHeader() {
  const [name, setName] = useState('there');

  useEffect(() => {
    getUserInfo().then((info) => {
      if (info?.name) setName(info.name);
    });
  }, []);

  return (
    <View className="flex-row items-center rounded-2xl bg-cloud px-4 py-3">
      <View className="h-11 w-11 items-center justify-center rounded-full border border-dashed border-muted/40 bg-ink/5">
        <User size={20} color="#8A8F98" />
      </View>

      <View className="ml-3">
        <Text className="text-xs text-muted">{getGreeting()}</Text>
        <Text className="text-base font-semibold text-ink">{name}</Text>
      </View>

      <View className="flex-1" />

      <Pressable
        onPress={() => router.push('/(tabs)/history')}
        style={{ backgroundColor: '#FEFEFE' }}
        className="h-10 w-10 items-center justify-center rounded-full active:opacity-80">
        <CalendarDays size={18} color="#2C2F36" />
      </Pressable>

      <Pressable
        style={{ backgroundColor: '#FEFEFE' }}
        className="ml-2 h-10 w-10 items-center justify-center rounded-full active:opacity-80">
        <Bell size={18} color="#2C2F36" />
      </Pressable>
    </View>
  );
}
