import { Minus, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
};

export function Stepper({ value, onChange, min, max, step = 1, suffix }: StepperProps) {
  const [text, setText] = useState(String(value));

  // Keep the field in sync when value changes from outside typing (the
  // +/- buttons, or a unit toggle recalculating it).
  useEffect(() => {
    setText(String(value));
  }, [value]);

  const commit = () => {
    const parsed = Number(text);
    const clamped = Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.round(parsed))) : value;
    onChange(clamped);
    setText(String(clamped));
  };

  return (
    <View
      style={{ borderWidth: 1.5, borderColor: '#5FA8E0' }}
      className="mt-2 flex-row items-center justify-between rounded-2xl bg-frost/90 px-3 py-3">
      <Pressable
        onPress={() => onChange(Math.max(min, value - step))}
        className="h-10 w-10 items-center justify-center rounded-full bg-white active:opacity-80">
        <Minus size={18} color="#2C2F36" />
      </Pressable>

      <View className="flex-1 flex-row items-center justify-center">
        <TextInput
          value={text}
          onChangeText={setText}
          onBlur={commit}
          onSubmitEditing={commit}
          keyboardType="number-pad"
          style={{ fontSize: 22, fontWeight: '600', color: '#2C2F36', minWidth: 40, textAlign: 'center', padding: 0 }}
        />
        {suffix ? <Text className="text-base font-normal text-muted"> {suffix}</Text> : null}
      </View>

      <Pressable
        onPress={() => onChange(Math.min(max, value + step))}
        className="h-10 w-10 items-center justify-center rounded-full bg-white active:opacity-80">
        <Plus size={18} color="#2C2F36" />
      </Pressable>
    </View>
  );
}
