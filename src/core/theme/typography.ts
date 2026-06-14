import { Platform } from 'react-native';

export const FontFamily = {
  // System fonts — no bundle size cost
  regular:  Platform.select({ ios: 'System',    android: 'Roboto' })!,
  medium:   Platform.select({ ios: 'System',    android: 'Roboto-Medium' })!,
  bold:     Platform.select({ ios: 'System',    android: 'Roboto-Bold' })!,
  // Arabic — for RTL content
  arabic:   Platform.select({ ios: 'GeezaPro', android: 'sans-serif' })!,
  // Monospace — for times
  mono:     Platform.select({ ios: 'Menlo',     android: 'monospace' })!,
};

export const FontSize = {
  xs:    11,   // captions, labels
  sm:    13,   // secondary text
  base:  15,   // body
  md:    17,   // emphasized body
  lg:    20,   // section titles
  xl:    26,   // screen titles
  xxl:   34,   // hero text
  hero:  52,   // prayer name display
};

export const LineHeight = {
  tight:   1.2,
  normal:  1.5,
  relaxed: 1.75,
};