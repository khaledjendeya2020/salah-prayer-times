/**
 * @file core/theme/colors.ts
 * @purpose Single source of truth for all colors.
 * Islamic design language: deep navy + gold + cream.
 */

export const LightColors = {
  // Backgrounds
  bg:          '#FAFAF8',
  bgAlt:       '#F2EFE9',
  surface:     '#FFFFFF',
  surfaceAlt:  '#F7F4EE',

  // Primary — Gold
  primary:     '#B8860B',
  primaryLt:   '#D4A017',
  primaryDim:  'rgba(184,134,11,0.12)',

  // Text
  text:        '#1A1A2E',
  textSub:     '#4A4E69',
  textMuted:   '#9A9AB0',

  // Semantic
  success:     '#2E7D32',
  warning:     '#E65100',
  error:       '#C62828',
  info:        '#1565C0',

  // UI
  border:      'rgba(0,0,0,0.08)',
  borderAlt:   'rgba(0,0,0,0.14)',
  shadow:      'rgba(0,0,0,0.12)',
  overlay:     'rgba(0,0,0,0.5)',
};

export const DarkColors: typeof LightColors = {
  bg:          '#070A12',
  bgAlt:       '#0D1120',
  surface:     '#111828',
  surfaceAlt:  '#161D2C',

  primary:     '#C9A84C',
  primaryLt:   '#E8C96A',
  primaryDim:  'rgba(201,168,76,0.12)',

  text:        '#E8EAF0',
  textSub:     '#8892A4',
  textMuted:   '#4A5568',

  success:     '#4ADE80',
  warning:     '#FBBF24',
  error:       '#F87171',
  info:        '#60A5FA',

  border:      'rgba(255,255,255,0.07)',
  borderAlt:   'rgba(255,255,255,0.12)',
  shadow:      'rgba(0,0,0,0.5)',
  overlay:     'rgba(0,0,0,0.7)',
};

export type AppColors = typeof LightColors;