/**
 * @file app/index.tsx
 * @purpose Splash screen — initializes app state, then redirects.
 * Shows branded animation while:
 *   1. Zustand rehydrates from storage (MMKV + AsyncStorage)
 *   2. Query cache loads from AsyncStorage persister
 *   3. Checks if location is already saved
 * Then redirects to → (tabs)/index (Home)
 */
import { useLocationStore } from '@core/store/location.store';
import { useSettingsStore } from '@core/store/settings.store';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming
} from 'react-native-reanimated';

export default function SplashScreen() {
  const { location }           = useLocationStore();
  const { _hasHydrated }        = useSettingsStore();
  const [ready, setReady]       = useState(false);

  // Animations
  const logoScale   = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const barWidth    = useSharedValue(0);

  useEffect(() => {
    logoScale.value   = withSpring(1, { damping: 10, stiffness: 100 });
    logoOpacity.value = withTiming(1, { duration: 600 });
    barWidth.value    = withDelay(400, withTiming(100, { duration: 1200 }));
  }, []);

  useEffect(() => {
    // Wait for Zustand rehydration, then navigate
    if (!_hasHydrated) return;
    const timer = setTimeout(() => {
      router.replace((location ? '/(tabs)' : '/(tabs)/location') as any);
    }, 1800);
    return () => clearTimeout(timer);
  }, [_hasHydrated, location]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity:   logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value}%` as any,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <Text style={styles.logoIcon}>☽</Text>
        <Text style={styles.logoText}>Salah</Text>
        <Text style={styles.logoSub}>Prayer Times</Text>
      </Animated.View>
      <View style={styles.progressBar}>
        <Animated.View style={[styles.progressFill, barStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#070A12', alignItems: 'center', justifyContent: 'center' },
  logoWrap:     { alignItems: 'center' },
  logoIcon:     { fontSize: 56, marginBottom: 12 },
  logoText:     { fontSize: 40, fontWeight: '800', color: '#C9A84C', letterSpacing: 4 },
  logoSub:      { fontSize: 13, color: '#4A5568', letterSpacing: 3, marginTop: 6 },
  progressBar:  { position: 'absolute', bottom: 80, left: 48, right: 48, height: 2, backgroundColor: '#1A1A2E', borderRadius: 1 },
  progressFill: { height: 2, backgroundColor: '#C9A84C', borderRadius: 1 },
});