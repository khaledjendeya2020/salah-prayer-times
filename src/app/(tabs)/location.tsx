import { prayerApi } from '@core/api/prayer.api';
import { useLocationStore, type Location } from '@core/store/location.store';
import { useTheme } from '@core/theme/useTheme';
import { useGPSLocation } from '@features/location/useGPSLocation';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useDebounce } from '@shared/hooks/useDebounce';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable, StyleSheet,
    Text, TextInput,
    View,
} from 'react-native';

export default function LocationScreen() {
  const { colors } = useTheme();
  const qc          = useQueryClient();
  const { location, savedCities, setLocation, saveCity, removeCity } = useLocationStore();
  const { detectGPS, loading: gpsLoading, error: gpsError } = useGPSLocation();

  const [query,     setQuery]     = useState('');
  const [results,   setResults]   = useState<Location[]>([]);
  const [searching, setSearching] = useState(false);
  const debounced = useDebounce(query, 500);

  useEffect(() => {
    if (debounced.length < 3) { setResults([]); return; }
    let cancelled = false;
    setSearching(true);
    prayerApi.searchCity(debounced)
      .then(r => { if (!cancelled) setResults(
        r.map(x => ({
          latitude: x.lat, longitude: x.lng,
          city: x.name, country: x.country, isGPS: false,
        }))
      );})
      .catch(() => { if (!cancelled) setResults([]); })
      .finally(() => { if (!cancelled) setSearching(false); });
    return () => { cancelled = true; };
  }, [debounced]);

  const pick = (city: Location) => {
    setLocation(city); saveCity(city);
    setQuery(''); setResults([]);
    // Invalidate so prayer times refetch for new coordinates
    qc.invalidateQueries({ queryKey: ['prayerTimes'] });
  };

  return (
    <SafeScreen>
      <View style={s.hdr}>
        <View style={s.hdrLeft}>
          <Text style={[s.title, { color: colors.text }]}>Location</Text>
          {location && (
            <Text style={[s.cur, { color: colors.primary }]} numberOfLines={1} ellipsizeMode="tail">
              📍 {location.city}, {location.country}
            </Text>
          )}
        </View>
        <Pressable onPress={() => router.push('/(tabs)/settings' as any)} style={s.settingsBtn}>
          <Ionicons name="settings-outline" size={24} color={colors.textMuted} />
        </Pressable>
      </View>

      <Pressable
        style={[s.gps, { backgroundColor: colors.primaryDim, borderColor: colors.primary }]}
        onPress={detectGPS}
        disabled={gpsLoading}
      >
        {gpsLoading
          ? <ActivityIndicator color={colors.primary} />
          : <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 15 }}>
              📡 Use GPS Location
            </Text>}
      </Pressable>
      {gpsError && <Text style={[s.err, { color: colors.error }]}>{gpsError}</Text>}

      <View style={[s.srch, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text>🔍</Text>
        <TextInput
          style={[s.inp, { color: colors.text }]}
          placeholder='Search city (min 3 chars)...'
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize='none'
        />
        {searching && <ActivityIndicator size='small' color={colors.primary} />}
      </View>

      {results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={(_, i) => String(i)}
          style={{ maxHeight: 220 }}
          renderItem={({ item }) => (
            <Pressable
              style={[s.res, { borderColor: colors.border }]}
              onPress={() => pick(item)}
            >
              <Text style={{ color: colors.text, fontWeight: '600' }}>{item.city}</Text>
              <Text style={{ color: colors.textSub, fontSize: 12 }}>{item.country}</Text>
            </Pressable>
          )}
        />
      )}

      {savedCities.length > 0 && (
        <>
          <Text style={[s.sec, { color: colors.textMuted }]}>SAVED CITIES</Text>
          {savedCities.map(city => (
            <Pressable
              key={`${city.city}${city.country}`}
              style={[
                s.saved,
                { backgroundColor: colors.surface },
                { borderColor: location?.city === city.city ? colors.primary : colors.border },
              ]}
              onPress={() => pick(city)}
            >
              <Text style={{ color: colors.text, flex: 1, fontWeight: '600' }}>
                {city.isGPS ? '📍' : '🏙'} {city.city}
              </Text>
              <Text style={{ color: colors.textSub, fontSize: 12 }}>{city.country}</Text>
              <Pressable
                onPress={() => removeCity(city.city)}
                style={{ padding: 6 }}
              >
                <Text style={{ color: colors.textMuted, fontSize: 16 }}>✕</Text>
              </Pressable>
            </Pressable>
          ))}
        </>
      )}
    </SafeScreen>
  );
}

const s = StyleSheet.create({
  hdr:   { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
           padding: 20, paddingBottom: 8 },
  hdrLeft: { flex: 1, marginRight: 12 },
  title: { fontSize: 24, fontWeight: '800' },
  cur:   { fontSize: 13, marginTop: 4 },
  settingsBtn: { padding: 4, marginTop: 2 },
  gps:   { margin: 16, padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  err:   { marginHorizontal: 16, fontSize: 12, marginBottom: 8 },
  srch:  { flexDirection: 'row', alignItems: 'center', gap: 8,
           marginHorizontal: 16, marginBottom: 8,
           padding: 12, borderRadius: 12, borderWidth: 1 },
  inp:   { flex: 1, fontSize: 15 },
  res:   { flexDirection: 'row', justifyContent: 'space-between',
           paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1 },
  sec:   { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8,
           fontSize: 10, letterSpacing: 2 },
  saved: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
           marginBottom: 8, padding: 14, borderRadius: 12, borderWidth: 1 },
});