import { Pressable, Text, View } from 'react-native';

type UnitToggleProps<T extends string> = {
  options: readonly [T, T];
  value: T;
  onChange: (value: T) => void;
};

export function UnitToggle<T extends string>({ options, value, onChange }: UnitToggleProps<T>) {
  return (
    <View className="flex-row overflow-hidden rounded-full bg-frost/90" style={{ borderWidth: 1.5, borderColor: '#5FA8E0' }}>
      {options.map((option) => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={{ backgroundColor: active ? '#5FA8E0' : 'transparent' }}
            className="px-4 py-2">
            <Text className={active ? 'font-semibold text-white' : 'font-semibold text-ink'}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
