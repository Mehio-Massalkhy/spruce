import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  bg: '#F4F2EB',
  bgDeep: '#E9E5D8',
  surface: '#FFFFFF',
  surfaceMuted: '#FBFAF5',
  surfaceAlt: '#EFECE1',
  ink: '#14211C',
  inkSoft: '#3E514A',
  muted: '#78877F',
  line: '#E3DFD2',
  lineStrong: '#D2CDBE',
  primary: '#0F6B57',
  primaryDark: '#0A4E40',
  primaryTint: '#E2EFE9',
  accent: '#D9982F',
  accentTint: '#FBF0DA',
  danger: '#AC3A2D',
  dangerTint: '#FAEAE6',
  success: '#2E7850',
  successTint: '#E7F2E9',
  star: '#D79A2B',
  white: '#FFFFFF',
  overlay: 'rgba(15, 26, 22, 0.45)',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radii = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const layout = {
  gutter: 20,
  maxWidth: 620,
  tabBarHeight: 62,
} as const;

export const fonts = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
  }),
};

export type TextVariant =
  | 'display'
  | 'displaySmall'
  | 'title'
  | 'section'
  | 'body'
  | 'bodyStrong'
  | 'small'
  | 'caption'
  | 'micro'
  | 'label';

export const textStyles: Record<TextVariant, TextStyle> = {
  display: {
    fontFamily: fonts.serif,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -0.9,
    color: colors.ink,
  },
  displaySmall: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.ink,
  },
  section: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: colors.ink,
  },
  body: { fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600', color: colors.ink },
  small: { fontSize: 13, lineHeight: 19, color: colors.inkSoft },
  caption: { fontSize: 12, lineHeight: 17, color: colors.muted },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  label: { fontSize: 13, lineHeight: 17, fontWeight: '600', color: colors.ink },
};

export type TextTone =
  | 'ink'
  | 'soft'
  | 'muted'
  | 'primary'
  | 'danger'
  | 'white'
  | 'accent'
  | 'success';

export const toneColors: Record<TextTone, string> = {
  ink: colors.ink,
  soft: colors.inkSoft,
  muted: colors.muted,
  primary: colors.primary,
  danger: colors.danger,
  white: colors.white,
  accent: colors.accent,
  success: colors.success,
};

export const avatarTones = [
  { bg: '#E2EFE9', fg: '#0F6B57' },
  { bg: '#F7E9D6', fg: '#97601A' },
  { bg: '#E8EAF6', fg: '#3D4C8C' },
  { bg: '#F8E5E2', fg: '#9E423B' },
  { bg: '#EAF1DA', fg: '#4C6B22' },
  { bg: '#F0E5F3', fg: '#6C3D7A' },
  { bg: '#DFEFF2', fg: '#25636B' },
  { bg: '#F3EADF', fg: '#7A5B3B' },
] as const;

export const cardShadow: ViewStyle = {
  shadowColor: '#16241E',
  shadowOpacity: 0.07,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 10 },
  elevation: 3,
};

export const floatingShadow: ViewStyle = {
  shadowColor: '#0F1A16',
  shadowOpacity: 0.16,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 12 },
  elevation: 8,
};
