/**
 * Route: /prayer/fajr  /prayer/asr  etc.
 * Presented as a modal (presentation: 'modal' in root _layout.tsx).
 * Shows time, 12h format, countdown, rak'ah count, method, madhab.
 */
import { useSettingsStore } from '@core/store/settings.store';
import { useTheme } from '@core/theme/useTheme';
import { formatCountdown, secondsUntil, to12Hour } from '@features/prayer/prayer.utils';
import { usePrayerTimes } from '@features/prayer/usePrayerTimes';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const INFO = {
  fajr:    { emoji: '🌙', rakah: 2, desc: 'Pre-dawn prayer before sunrise.'        },
  dhuhr:   { emoji: '☀️', rakah: 4, desc: 'Midday — after the sun passes its zenith.' },
  asr:     { emoji: '🌤', rakah: 4, desc: 'Afternoon — timing depends on madhab.'    },
  maghrib: { emoji: '🌅', rakah: 3, desc: 'Sunset — shortly after the sun sets.'     },
  isha:    { emoji: '🌃', rakah: 4, desc: 'Night — after twilight disappears.'       },
} as const;

export default function PrayerDetailScreen() {
  const { name }          = useLocalSearchParams<{ name: string }>();
  const router             = useRouter();
  const { colors }         = useTheme();
  const { method, madhab } = useSettingsStore();
  const { data }           = usePrayerTimes();

  const key  = (name ?? 'fajr').toLowerCase() as keyof typeof INFO;
  const info = INFO[key] ?? INFO.fajr;
  const cap  = key.charAt(0).toUpperCase() + key.slice(1);
  const raw  = (data?.timings as any)?.[cap] ?? '--:--';

  return (
    <View style={[s.wrap, { backgroundColor: colors.bg }]}>
      <Pressable style={s.close} onPress={() => router.back()}>
        <Text style={{ color: colors.primary, fontSize: 22 }}>✕</Text>
      </Pressable>

      <Text style={s.emoji}>{info.emoji}</Text>
      <Text style={[s.name, { color: colors.primary }]}>{cap}</Text>

      <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[s.lbl, { color: colors.textMuted }]}>TIME</Text>
        <Text style={[s.big, { color: colors.text }]}>{raw}</Text>
        <Text style={[s.sub, { color: colors.textSub }]}>{to12Hour(raw)}</Text>
        <Text style={[s.cd, { color: colors.primary }]}>
          in {formatCountdown(secondsUntil(raw))}
        </Text>
      </View>

      <View style={s.row}>
        {[
          { label: 'Rak\'ah', value: String(info.rakah)                    },
          { label: 'Madhab', value: madhab === 0 ? 'Shafi' : 'Hanafi'   },
          { label: 'Method', value: method === 3 ? 'MWL'   : `M${method}` },
        ].map(({ label, value }) => (
          <View key={label}
            style={[s.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[s.plbl, { color: colors.textMuted }]}>{label}</Text>
            <Text style={[s.pval, { color: colors.text }]}>{value}</Text>
          </View>
        ))}
      </View>

      <Text style={[s.desc, { color: colors.textSub }]}>{info.desc}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap:  { flex: 1, alignItems: 'center', paddingTop: 48, paddingHorizontal: 24 },
  close: { position: 'absolute', top: 20, right: 20, padding: 8 },
  emoji: { fontSize: 60, marginBottom: 8 },
  name:  { fontSize: 34, fontWeight: '800', marginBottom: 20 },
  card:  { width: '100%', borderRadius: 16, borderWidth: 1,
           padding: 20, alignItems: 'center', marginBottom: 18 },
  lbl:   { fontSize: 9, letterSpacing: 2, marginBottom: 6 },
  big:   { fontSize: 44, fontWeight: '800' },
  sub:   { fontSize: 18, marginTop: 3 },
  cd:    { fontSize: 14, fontWeight: '700', marginTop: 8, letterSpacing: 0.5 },
  row:   { flexDirection: 'row', gap: 10, marginBottom: 20,
           flexWrap: 'wrap', justifyContent: 'center' },
  pill:  { borderRadius: 10, borderWidth: 1, padding: 12,
           minWidth: 90, alignItems: 'center' },
  plbl:  { fontSize: 9, letterSpacing: 1, marginBottom: 4 },
  pval:  { fontSize: 14, fontWeight: '700' },
  desc:  { fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 310 },
});