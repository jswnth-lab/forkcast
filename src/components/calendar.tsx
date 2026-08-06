import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SkeletonBlock, SkeletonLine, useShimmerSweep } from '@/components/skeleton';

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getWeekDates(reference: Date) {
  const start = new Date(reference);
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return day;
  });
}

function isSameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function CalendarShell({ children }: { children: React.ReactNode }) {
  return (
    <View className="mt-4 w-[90%] max-w-full min-h-[120px] self-center rounded-3xl bg-white px-6 py-6">
      {children}
    </View>
  );
}

function CalendarSkeleton() {
  const sweep = useShimmerSweep();

  return (
    <CalendarShell>
      <View className="flex-row items-center justify-between">
        <SkeletonLine sweep={sweep} width={120} height={16} />

        <View className="flex-row items-center gap-2">
          <SkeletonBlock sweep={sweep} width={32} height={32} borderRadius={16} />
          <SkeletonBlock sweep={sweep} width={32} height={32} borderRadius={16} />
        </View>
      </View>

      <View className="mt-4 flex-row items-center justify-between">
        {DAY_LETTERS.map((letter, index) => (
          <View key={`${letter}-${index}`} className="items-center">
            <SkeletonLine sweep={sweep} width={10} height={10} />
            <View className="mt-1">
              <SkeletonBlock sweep={sweep} width={36} height={36} borderRadius={18} />
            </View>
          </View>
        ))}
      </View>
    </CalendarShell>
  );
}

function CalendarContent() {
  const [reference, setReference] = useState(() => new Date());

  const monthLabel = useMemo(
    () => reference.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    [reference],
  );

  const weekDates = useMemo(() => getWeekDates(reference), [reference]);
  const today = useMemo(() => new Date(), []);

  const changeWeek = (deltaWeeks: number) => {
    setReference((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaWeeks * 7);
      return next;
    });
  };

  return (
    <CalendarShell>
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-semibold text-ink">{monthLabel}</Text>

        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => changeWeek(-1)}
            className="h-8 w-8 items-center justify-center rounded-full bg-cloud active:opacity-80">
            <ChevronLeft size={16} color="#2C2F36" />
          </Pressable>
          <Pressable
            onPress={() => changeWeek(1)}
            className="h-8 w-8 items-center justify-center rounded-full bg-cloud active:opacity-80">
            <ChevronRight size={16} color="#2C2F36" />
          </Pressable>
        </View>
      </View>

      <View className="mt-4 flex-row items-center justify-between">
        {weekDates.map((date, index) => {
          const active = isSameDay(date, today);
          return (
            <View key={date.toISOString()} className="items-center">
              <Text className="text-xs text-muted">{DAY_LETTERS[index]}</Text>
              <View
                style={{ backgroundColor: active ? '#D6F3A1' : 'transparent' }}
                className="mt-1 h-9 w-9 items-center justify-center rounded-full">
                <Text className="text-sm font-semibold text-ink">{date.getDate()}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </CalendarShell>
  );
}

export function Calendar({ loading = false }: { loading?: boolean }) {
  return loading ? <CalendarSkeleton /> : <CalendarContent />;
}
