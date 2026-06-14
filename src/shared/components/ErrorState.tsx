import { useTheme } from '@core/theme/useTheme';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export function ErrorState({
  message = 'Something went wrong. Check your connection.',
  onRetry,
}: { message?: string; onRetry?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={s.c}>
      <Text style={s.ico}>⚠️</Text>
      <Text style={[s.title, { color: colors.text }]}>Unable to Load</Text>
      <Text style={[s.msg,   { color: colors.textSub }]}>{message}</Text>
      {onRetry && (
        <Pressable
          style={[s.btn, { backgroundColor: colors.primaryDim, borderColor: colors.primary }]}
          onPress={onRetry}
        >
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Try Again</Text>
        </Pressable>
      )}
    </View>
  );
}

export function EmptyState({
  title = 'Nothing here', subtitle = '', icon = '📭',
}: { title?: string; subtitle?: string; icon?: string }) {
  const { colors } = useTheme();
  return (
    <View style={s.c}>
      <Text style={s.ico}>{icon}</Text>
      <Text style={[s.title, { color: colors.text }]}>{title}</Text>
      {!!subtitle && <Text style={[s.msg, { color: colors.textSub }]}>{subtitle}</Text>}
    </View>
  );
}

export function LoadingSpinner({ message }: { message?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[s.c, { backgroundColor: colors.bg }]}>
      <ActivityIndicator size='large' color={colors.primary} />
      {message && (
        <Text style={[s.msg, { color: colors.textSub, marginTop: 12 }]}>{message}</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  c:     { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  ico:   { fontSize: 48, marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  msg:   { fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 22 },
  btn:   { marginTop: 22, paddingHorizontal: 24, paddingVertical: 11,
           borderRadius: 10, borderWidth: 1 },
});