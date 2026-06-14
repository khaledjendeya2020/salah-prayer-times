/**
 * @file shared/components/Button.tsx
 * @purpose Polymorphic button supporting primary/ghost/outline variants.
 * Animated press feedback. Supports loading state.
 */
import { FontFamily, FontSize } from '@core/theme/typography';
import { useTheme } from '@core/theme/useTheme';
import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    ViewStyle
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

interface ButtonProps {
  title:     string;
  onPress:   () => void;
  variant?:  'primary' | 'outline' | 'ghost';
  size?:     'sm' | 'md' | 'lg';
  loading?:  boolean;
  disabled?: boolean;
  style?:    ViewStyle;
}

export function Button({
  title, onPress, variant = 'primary', size = 'md',
  loading = false, disabled = false, style,
}: ButtonProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn  = useCallback(() => { scale.value = withSpring(0.96); }, []);
  const handlePressOut = useCallback(() => { scale.value = withSpring(1); }, []);

  const sizeMap = {
    sm: { paddingVertical: 8,  paddingHorizontal: 16, fontSize: FontSize.sm  },
    md: { paddingVertical: 12, paddingHorizontal: 24, fontSize: FontSize.base },
    lg: { paddingVertical: 16, paddingHorizontal: 32, fontSize: FontSize.md  },
  };

  const variantStyles: Record<string, ViewStyle> = {
    primary: { backgroundColor: colors.primary },
    outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
    ghost:   { backgroundColor: 'transparent' },
  };
  const textColors: Record<string, string> = {
    primary: '#000',
    outline: colors.primary,
    ghost:   colors.primary,
  };

  return (
    <Animated.View style={[animStyle, style]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        disabled={disabled || loading}
        style={[
          styles.base,
          { paddingVertical: sizeMap[size].paddingVertical,
            paddingHorizontal: sizeMap[size].paddingHorizontal,
            borderRadius: 12 },
          variantStyles[variant],
          (disabled || loading) && styles.disabled,
        ]}
      >
        {loading
          ? <ActivityIndicator color={textColors[variant]} size="small" />
          : <Text style={{
              fontFamily: FontFamily.bold,
              fontSize:   sizeMap[size].fontSize,
              color:      textColors[variant],
            }}>{title}</Text>}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base:     { alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.45 },
});