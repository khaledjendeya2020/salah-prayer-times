import type { Location as SavedLocation } from '@core/store/location.store';
import { useLocationStore } from '@core/store/location.store';
import * as ExpoLocation from 'expo-location';
import { useState } from 'react';

export function useGPSLocation() {
  const { setLocation, saveCity } = useLocationStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectGPS = async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied. Enable it in Settings.');
        return;
      }
      const pos = await ExpoLocation.getCurrentPositionAsync({ accuracy: ExpoLocation.Accuracy.High });
      const [geocode] = await ExpoLocation.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const loc: SavedLocation = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        city: geocode?.city ?? geocode?.region ?? 'Unknown',
        country: geocode?.country ?? '',
        isGPS: true,
      };
      setLocation(loc);
      saveCity(loc);
    } catch (e: any) {
      setError(e.message ?? 'Failed to get GPS location');
    } finally {
      setLoading(false);
    }
  };

  return { detectGPS, loading, error };
}
