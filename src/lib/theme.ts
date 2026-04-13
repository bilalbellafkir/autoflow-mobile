import { StyleSheet } from 'react-native'

export const colors = {
  blue: '#2563eb',
  blueDark: '#1d4ed8',
  blueLight: '#eff6ff',
  blueText: '#1e40af',
  green: '#16a34a',
  greenLight: '#f0fdf4',
  greenText: '#15803d',
  red: '#dc2626',
  redLight: '#fef2f2',
  redText: '#b91c1c',
  amber: '#d97706',
  amberLight: '#fffbeb',
  amberText: '#b45309',
  gray: '#6b7280',
  grayLight: '#f9fafb',
  border: '#e5e7eb',
  surface: '#ffffff',
  text: '#111827',
  textSecondary: '#6b7280',
  textTertiary: '#9ca3af',
  bg: '#f3f4f6',
}

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
}

export const typography = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  h2: { fontSize: 18, fontWeight: '600', color: colors.text, letterSpacing: -0.3 },
  h3: { fontSize: 15, fontWeight: '600', color: colors.text },
  body: { fontSize: 14, fontWeight: '400', color: colors.text, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '400', color: colors.textSecondary },
  label: { fontSize: 11, fontWeight: '500', color: colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  mono: { fontSize: 12, fontFamily: 'monospace', color: colors.textSecondary },
})
