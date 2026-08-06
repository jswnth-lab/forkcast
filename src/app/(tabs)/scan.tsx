import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import { getOpenFoodFactsByBarcode } from '@/lib/api';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<'idle' | 'looking-up' | 'not-found'>('idle');
  const [error, setError] = useState<string | null>(null);
  const scannedRef = useRef(false);

  // Reset the scan lock whenever this screen regains focus, so the user can
  // scan again after returning from Food Detail or a failed lookup.
  useFocusEffect(
    useCallback(() => {
      scannedRef.current = false;
      setStatus('idle');
      setError(null);
    }, []),
  );

  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    if (scannedRef.current) return;
    scannedRef.current = true;
    setStatus('looking-up');
    setError(null);

    try {
      const product = await getOpenFoodFactsByBarcode(result.data);
      if (!product) {
        setStatus('not-found');
        scannedRef.current = false;
        return;
      }

      router.push({
        pathname: '/food-detail',
        params: {
          name: product.name,
          calories: String(product.calories),
          protein: String(product.protein),
          carbs: String(product.carbs),
          fat: String(product.fat),
          source: product.source,
          barcode: product.barcode,
          imageUrl: product.imageUrl ?? '',
        },
      });
    } catch (err) {
      setError(String(err));
      scannedRef.current = false;
      setStatus('idle');
    }
  };

  if (!permission) {
    return <View className="flex-1 bg-cloud" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-cloud">
        <SafeAreaView className="flex-1 px-[5%] pt-[5%]">
          <AppHeader />

          <View className="flex-1 items-center justify-center">
            <Text className="text-2xl font-semibold text-ink">Scan Barcode</Text>
            <Text className="mt-2 text-center text-muted">
              Forkcast needs camera access to scan a food's barcode.
            </Text>
            <Pressable
              onPress={requestPermission}
              className="mt-6 items-center rounded-full bg-sky px-6 py-4 active:opacity-80">
              <Text className="font-semibold text-white">Grant camera access</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-cloud">
      <SafeAreaView className="flex-1 px-[5%] pt-[5%]">
        <AppHeader />

        <Text className="mt-4 text-2xl font-semibold text-ink">Scan Barcode</Text>
        <Text className="mt-1 text-sm text-muted">Point the camera at a product barcode.</Text>

        <View className="mt-4 flex-1 overflow-hidden rounded-2xl">
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'],
            }}
            onBarcodeScanned={status === 'looking-up' ? undefined : handleBarcodeScanned}
          />
        </View>

        {status === 'looking-up' && (
          <View className="mt-4 rounded-2xl bg-frost/60 px-4 py-3">
            <Text className="text-ink">Looking up product...</Text>
          </View>
        )}
        {status === 'not-found' && (
          <View className="mt-4 rounded-2xl bg-amber/50 px-4 py-3">
            <Text className="text-ink">No product found for that barcode. Try again.</Text>
          </View>
        )}
        {error && (
          <View className="mt-4 rounded-2xl bg-coral/20 px-4 py-3">
            <Text className="text-coral">{error}</Text>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}
