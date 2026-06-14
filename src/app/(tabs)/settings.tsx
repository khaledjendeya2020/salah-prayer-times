/**
 * @file app/(tabs)/settings.tsx
 * @purpose Settings screen — every preference change takes effect immediately.
 * Changing method/madhab invalidates the prayer query and reschedules notifications.
 */
import { useLocationStore } from '@core/store/location.store';
import { useSettingsStore } from '@core/store/settings.store';
import { useTheme } from '@core/theme/useTheme';
import { useQueryClient } from '@tanstack/react-query';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

const METHODS = [
  { id: 2,  name: 'ISNA (North America)' },
  { id: 3,  name: 'Muslim World League' },
  { id: 4,  name: 'Umm al-Qura (Makkah)' },
  { id: 5,  name: 'Egyptian Authority' },
  { id: 8,  name: 'Gulf Region' },
  { id: 13, name: 'Turkey (Diyanet)' },
];

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { location } = useLocationStore();
  const settings   = useSettingsStore();
  const qc         = useQueryClient();

  const handleMethodChange = (id: number) => {
    settings.setMethod(id);
    // Invalidate cache — new method changes all prayer times
    qc.invalidateQueries({ queryKey: ['prayerTimes'] });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}>

      {/* ── Current Location ── */}
      {location && (
        <View style={styles.locRow}>
          <Text style={[styles.locIcon]}>📍</Text>
          <Text style={[styles.locText, { color: colors.text }]} numberOfLines={1}>
            {location.city}, {location.country}
          </Text>
        </View>
      )}

      {/* ── Appearance ── */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>APPEARANCE</Text>

      {['light', 'dark', 'system'].map((t) => (
        <Pressable
          key={t}
          style={[styles.row, { borderColor: colors.border },
            settings.theme === t && { borderColor: colors.primary, backgroundColor: colors.primaryDim }]}
          onPress={() => settings.setTheme(t as any)}
        >
          <Text style={{ color: colors.text, textTransform: 'capitalize' }}>{t} Theme</Text>
          {settings.theme === t && <Text style={{ color: colors.primary }}>✓</Text>}
        </Pressable>
      ))}

      {/* ── Calculation Method ── */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>CALCULATION METHOD</Text>
      {METHODS.map((m) => (
        <Pressable
          key={m.id}
          style={[styles.row, { borderColor: colors.border },
            settings.method === m.id && { borderColor: colors.primary, backgroundColor: colors.primaryDim }]}
          onPress={() => handleMethodChange(m.id)}
        >
          <Text style={{ color: colors.text }}>{m.name}</Text>
          {settings.method === m.id && <Text style={{ color: colors.primary }}>✓</Text>}
        </Pressable>
      ))}

      {/* ── Madhab ── */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>ASR MADHAB</Text>
      {[{ id: 0, label: 'Shafi / Maliki / Hanbali' }, { id: 1, label: 'Hanafi' }].map((m) => (
        <Pressable
          key={m.id}
          style={[styles.row, { borderColor: colors.border },
            settings.madhab === m.id && { borderColor: colors.primary, backgroundColor: colors.primaryDim }]}
          onPress={() => settings.setMadhab(m.id as 0|1)}
        >
          <Text style={{ color: colors.text }}>{m.label}</Text>
          {settings.madhab === m.id && <Text style={{ color: colors.primary }}>✓</Text>}
        </Pressable>
      ))}

      {/* ── Notifications ── */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>NOTIFICATIONS</Text>
      <View style={[styles.row, { borderColor: colors.border, justifyContent: 'space-between' }]}>
        <Text style={{ color: colors.text }}>Prayer Reminders</Text>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={settings.toggleNotifications}
          trackColor={{ true: colors.primary }}
        />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 10, letterSpacing: 2, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 },
  row:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  marginHorizontal: 16, marginBottom: 8, padding: 14, borderRadius: 10, borderWidth: 1 },
  locRow:       { flexDirection: 'row', alignItems: 'center', gap: 6,
                  marginHorizontal: 16, marginTop: 12, marginBottom: 4,
                  padding: 12, borderRadius: 10, backgroundColor: 'transparent' },
  locIcon:      { fontSize: 16 },
  locText:      { fontSize: 15, fontWeight: '600', flexShrink: 1 },
});