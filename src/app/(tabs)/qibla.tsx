import { useLocationStore } from '@core/store/location.store';
import { useTheme } from '@core/theme/useTheme';
import { useQiblaDirection } from '@features/qibla/useQiblaDirection';
import { SafeScreen } from '@shared/components/SafeScreen';
import { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

const SZ = Math.min(Dimensions.get('window').width - 80, 270);

export default function QiblaScreen() {
  const { colors }   = useTheme();
  const { location }  = useLocationStore();
  const { needleRotation, distanceKm, accuracy, qiblaBearing } = useQiblaDirection();
  const rot = useSharedValue(0);

  useEffect(() => {
    rot.value = withSpring(needleRotation, { damping: 12, stiffness: 80 });
  }, [needleRotation]);

  const needleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }));

  const accColor = { low: colors.error, medium: colors.warning, high: colors.success }[accuracy];

  return (
    <SafeScreen>
      <View style={s.wrap}>
        <Text style={[s.heading, { color: colors.text }]}>Qibla Direction</Text>
        <Text style={[s.sub, { color: colors.textSub }]}>
          📍 {location?.city ?? 'Set your location first'}
        </Text>

        <View style={[s.ring, { borderColor: colors.border }]}>
          <View style={[s.inner, { backgroundColor: colors.surface }]}>
            <Animated.View style={[s.needle, needleStyle]}>
              <Text style={s.kaabaIco}>🕋</Text>
              <View style={[s.nBar,  { backgroundColor: colors.primary }]} />
              <View style={[s.nTail, { backgroundColor: colors.error   }]} />
            </Animated.View>
          </View>
          {['N','E','S','W'].map((d, i) => (
            <Text key={d} style={[
              s.cardinal,
              { color: d === 'N' ? colors.primary : colors.textMuted },
              { transform: [{ rotate: `${i * 90}deg` }, { translateY: -(SZ / 2 + 26) }] },
            ]}>{d}</Text>
          ))}
        </View>

        <View style={s.infoRow}>
          {[
            { lbl: 'DIRECTION', val: `${Math.round(qiblaBearing)}°`,        cl: colors.primary },
            { lbl: 'DISTANCE',  val: `${distanceKm.toLocaleString()} km`, cl: colors.text    },
            { lbl: 'ACCURACY',  val: accuracy,                              cl: accColor       },
          ].map(({ lbl, val, cl }) => (
            <View key={lbl}
              style={[s.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[s.plbl, { color: colors.textMuted }]}>{lbl}</Text>
              <Text style={[s.pval, { color: cl }]}>{val}</Text>
            </View>
          ))}
        </View>

        <Text style={[s.hint, { color: colors.textMuted }]}>
          {accuracy === 'low'
            ? 'Move device in a figure-8 pattern to calibrate'
            : 'Keep device flat and away from metal objects'}
        </Text>
      </View>
    </SafeScreen>
  );
}

const s = StyleSheet.create({
  wrap:     { flex: 1, alignItems: 'center', paddingTop: 24 },
  heading:  { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  sub:      { fontSize: 14, marginBottom: 32 },
  ring:     { width: SZ+30, height: SZ+30, borderRadius: (SZ+30)/2,
              borderWidth: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  inner:    { width: SZ, height: SZ, borderRadius: SZ/2, alignItems: 'center', justifyContent: 'center' },
  needle:   { alignItems: 'center', height: SZ * 0.7 },
  kaabaIco: { fontSize: 22, marginBottom: 4 },
  nBar:     { width: 4, flex: 1, borderRadius: 2 },
  nTail:    { width: 4, height: 38, borderRadius: 2 },
  cardinal: { position: 'absolute', fontSize: 13, fontWeight: '700', top: '50%' },
  infoRow:  { flexDirection: 'row', gap: 10, marginTop: 28, paddingHorizontal: 20 },
  pill:     { flex: 1, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center' },
  plbl:     { fontSize: 8, letterSpacing: 1.5, marginBottom: 5 },
  pval:     { fontSize: 14, fontWeight: '800' },
  hint:     { marginTop: 18, fontSize: 12, textAlign: 'center', paddingHorizontal: 32 },
});