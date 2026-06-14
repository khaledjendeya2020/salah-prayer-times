/**
 * Wraps every screen with:
 *  - Themed background color
 *  - Safe area padding (avoids notch / home indicator)
 * Use this instead of raw View on every screen root.
 */
import { useTheme } from '@core/theme/useTheme';
import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SafeScreenProps {
  children: React.ReactNode;
  style?:   ViewStyle;
  edges?:   ('top' | 'bottom' | 'left' | 'right')[];
}

export function SafeScreen({
  children, style, edges = ['top', 'bottom'],
}: SafeScreenProps) {
  const { colors } = useTheme();
  const insets      = useSafeAreaInsets();
  return (
    <View style={[
      { flex: 1, backgroundColor: colors.bg },
      edges.includes('top')    && { paddingTop:    insets.top    },
      edges.includes('bottom') && { paddingBottom: insets.bottom },
      style,
    ]}>
      {children}
    </View>
  );
}