import { useLocationStore } from '@core/store/location.store';
import { useEffect, useState } from 'react';

const KAABA = { lat: 21.4225, lng: 39.8262 };

function calculateBearing(lat1: number, lng1: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const φ1 = toRad(lat1);
  const φ2 = toRad(KAABA.lat);
  const λΔ = toRad(KAABA.lng - lng1);
  const y = Math.sin(λΔ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(λΔ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function haversineDistance(lat1: number, lng1: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const φ1 = toRad(lat1);
  const φ2 = toRad(KAABA.lat);
  const λΔ = toRad(KAABA.lng - lng1);
  const φΔ = φ2 - φ1;
  const a = Math.sin(φΔ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(λΔ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useQiblaDirection() {
  const { location } = useLocationStore();
  const [heading, setHeading] = useState(0);

  useEffect(() => {
    let sub: any;
    (async () => {
      try {
        const { watchHeadingAsync } = await import('expo-location');
        sub = watchHeadingAsync(data => setHeading(data.magHeading));
      } catch {
        // fallback if expo-location unavailable
      }
    })();
    return () => { sub?.remove?.(); };
  }, []);

  if (!location) {
    return {
      needleRotation: 0,
      distanceKm: 0,
      accuracy: 'low' as const,
      qiblaBearing: 0,
    };
  }

  const bearing = calculateBearing(location.latitude, location.longitude);
  const distance = Math.round(haversineDistance(location.latitude, location.longitude));
  const needleRotation = (bearing - heading + 360) % 360;

  return {
    needleRotation,
    distanceKm: distance,
    accuracy: (heading !== 0 ? 'high' : 'medium') as 'high' | 'medium' | 'low',
    qiblaBearing: Math.round(bearing),
  };
}
