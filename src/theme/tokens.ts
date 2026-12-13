import { Platform } from 'react-native';

export const COLORS = {
  bg: '#F5F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E6ECF5',
  borderStrong: '#D0D9E8',
  primary: '#155EEF',
  primaryDark: '#0B46C6',
  primarySoft: '#EEF4FF',
  primarySoftBorder: '#D1E0FF',
  text: '#101828',
  textSecondary: '#475467',
  textMuted: '#667085',
  success: '#12B76A',
  successText: '#027A48',
  successSoft: '#ECFDF3',
  successBorder: '#ABEFC6',
  warning: '#DC6803',
  warningText: '#B54708',
  warningSoft: '#FFFAEB',
  warningBorder: '#FEDF89',
  danger: '#D92D20',
  dangerText: '#B42318',
  dangerSoft: '#FEF3F2',
  dangerBorder: '#FECDCA',
  purple: '#6941C6',
  purpleSoft: '#F4F3FF',
  purpleBorder: '#D9D6FE',
  teal: '#0E9384',
  tealSoft: '#F0FDF9',
  tealBorder: '#99F6E0',
  overlay: 'rgba(16, 24, 40, 0.48)',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  xs: 8,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  micro: { fontSize: 11, lineHeight: 15 },
  caption: { fontSize: 12, lineHeight: 17 },
  body: { fontSize: 14, lineHeight: 20 },
  subtitle: { fontSize: 16, lineHeight: 22 },
  title: { fontSize: 18, lineHeight: 25 },
  heading: { fontSize: 20, lineHeight: 28 },
  hero: { fontSize: 24, lineHeight: 32 },
  display: { fontSize: 28, lineHeight: 36 },
} as const;

export const FONT_SCALE = {
  Nhỏ: 0.9,
  Vừa: 1,
  Lớn: 1.15,
} as const;

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.045,
      shadowRadius: 8,
    },
    android: {
      elevation: 1.5,
    },
    default: {},
  }),
  floating: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.14,
      shadowRadius: 14,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
  hero: Platform.select({
    ios: {
      shadowColor: '#155EEF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
    },
    android: {
      elevation: 5,
    },
    default: {},
  }),
} as const;
