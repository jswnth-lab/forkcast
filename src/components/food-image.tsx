import { ImageOff } from 'lucide-react-native';
import { Image, Text, View } from 'react-native';

type FoodImageProps = {
  uri: string | null | undefined;
  size: number;
  radius?: number;
};

export function FoodImage({ uri, size, radius = 16 }: FoodImageProps) {
  if (!uri) {
    return (
      <View
        style={{ width: size, height: size, borderRadius: radius }}
        className="items-center justify-center bg-frost/60">
        <ImageOff size={Math.round(size * 0.32)} color="#8A8F98" />
        <Text className="mt-1 text-[10px] text-muted">No image</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{ width: size, height: size, borderRadius: radius }}
      className="bg-frost/40"
    />
  );
}
