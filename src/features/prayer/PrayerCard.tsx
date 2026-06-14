import { useTheme } from '@core/theme/useTheme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface PrayerCardProps {
  name: string;
  time: string;
  isNext: boolean;
  isPast: boolean;
  onPress: (name: string) => void;
}

export function PrayerCard({ name, time, isNext, isPast, onPress }: PrayerCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      style={[
        styles.row,
        { borderColor: colors.border },
        isNext && { backgroundColor: colors.primaryDim, borderColor: colors.primary },
      ]}
      onPress={() => onPress(name)}
    >
      <Text style={[styles.name, { color: isNext ? colors.primary : isPast ? colors.textMuted : colors.text }]}>
        {name}
      </Text>
      <Text style={[styles.time, { color: colors.textSub }]}>{time}</Text>
      {isPast && <Text style={{ color: colors.success, marginLeft: 8 }}>✓</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  name:   { flex: 1, fontSize: 16, fontWeight: '600' },
  time:   { fontSize: 15 },
});
