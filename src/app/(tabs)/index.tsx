/**
 * @file app/(tabs)/index.tsx
 * @purpose Home screen — shows next prayer with live countdown,
 * full 5-prayer schedule with completion status, Hijri date.
 */
import { useLocationStore } from '@core/store/location.store';
import { useTheme } from '@core/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { getNextPrayer, getPastPrayers } from '@features/prayer/prayer.utils';
import { usePrayerCountdown } from '@features/prayer/usePrayerCountdown';
import { usePrayerTimes } from '@features/prayer/usePrayerTimes';
import { ErrorState, LoadingSpinner } from '@shared/components/ErrorState';
import { SafeScreen } from '@shared/components/SafeScreen';
import { router } from 'expo-router';
import { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView, StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
const PRAYER_ICONS = { Fajr:'🌙', Dhuhr:'☀️', Asr:'🌤', Maghrib:'🌅', Isha:'🌃' };


export default function HomeScreen() {
  const { colors }       = useTheme();
  const insets            = useSafeAreaInsets();
  const { location }      = useLocationStore();
  const { data, isLoading, isError, refetch, isRefetching } = usePrayerTimes();

  const nextPrayer   = useMemo(() => data ? getNextPrayer(data.timings) : null, [data]);
  const pastPrayers  = useMemo(() => data ? getPastPrayers(data.timings) : [], [data]);
  const { countdown } = usePrayerCountdown(nextPrayer?.time);

  if (isLoading) return <LoadingSpinner />;
  if (isError)   return <ErrorState onRetry={refetch} />;

  const hijri = data?.date.hijri;

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header: location left + settings right ── */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => router.push('/(tabs)/location' as any)}>
              <Text style={[styles.city, { color: colors.text }]} numberOfLines={1} ellipsizeMode="tail">
                📍 {location?.city ?? 'Select Location'}
              </Text>
            </Pressable>
            {hijri && (
              <Text style={[styles.hijri, { color: colors.textSub }]}>
                {hijri.day} {hijri.month.en} {hijri.year} AH
              </Text>
            )}
          </View>
          <Pressable onPress={() => router.push('/(tabs)/settings' as any)} style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={24} color={colors.textMuted} />
          </Pressable>
        </View>

        {/* ── Next Prayer Card ── */}
        {nextPrayer && (
          <View style={[styles.nextCard, { backgroundColor: colors.surface }]}>
            <Text style={styles.nextLabel}>NEXT PRAYER</Text>
            <Text style={[styles.nextName, { color: colors.primary }]}>
              {PRAYER_ICONS[nextPrayer.name as keyof typeof PRAYER_ICONS]} {nextPrayer.name}
            </Text>
            <Text style={[styles.nextTime, { color: colors.text }]}>{nextPrayer.time}</Text>
            <Text style={[styles.countdown, { color: colors.primary }]}>{countdown}</Text>
          </View>
        )}

        {/* ── Prayer Schedule ── */}
        <View style={styles.schedule}>
          {PRAYERS.map((prayer) => {
            const time    = data?.timings[prayer];
            const isPast  = pastPrayers.includes(prayer);
            const isNext  = nextPrayer?.name === prayer;
            return (
              <Pressable
                key={prayer}
                style={[
                  styles.prayerRow,
                  { borderColor: colors.border },
                  isNext && { backgroundColor: colors.primaryDim, borderColor: colors.primary },
                ]}
                onPress={() => router.push(`/prayer/${prayer.toLowerCase()}` as any)}
              >
                <Text style={styles.prayerIcon}>{PRAYER_ICONS[prayer]}</Text>
                <Text style={[styles.prayerName,
                  { color: isNext ? colors.primary : isPast ? colors.textMuted : colors.text }]}>
                  {prayer}
                </Text>
                <Text style={[styles.prayerTime, { color: colors.textSub, fontFamily: 'monospace' }]}>
                  {time}
                </Text>
                {isPast && <Text style={{ color: colors.success, marginLeft: 8 }}>✓</Text>}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header:      { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
                 paddingHorizontal: 20, paddingBottom: 12 },
  headerLeft:  { flex: 1, marginRight: 12 },
  city:        { fontSize: 17, fontWeight: '700' },
  hijri:       { fontSize: 13, marginTop: 3 },
  settingsBtn: { padding: 4, marginTop: 2 },
  nextCard:    { margin: 20, padding: 24, borderRadius: 20, alignItems: 'center',
                 shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
                 shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  nextLabel:   { fontSize: 10, letterSpacing: 2, color: '#888', marginBottom: 8 },
  nextName:    { fontSize: 40, fontWeight: '800', marginBottom: 4 },
  nextTime:    { fontSize: 22, fontWeight: '600' },
  countdown:   { fontSize: 16, fontWeight: '700', marginTop: 8, letterSpacing: 1 },
  schedule:    { paddingHorizontal: 20 },
  prayerRow:   { flexDirection: 'row', alignItems: 'center', padding: 14,
                 borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  prayerIcon:  { fontSize: 18, marginRight: 12 },
  prayerName:  { flex: 1, fontSize: 16, fontWeight: '600' },
  prayerTime:  { fontSize: 15 },
});