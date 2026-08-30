export const palette = {
  // Primary Indigo Scale
  indigo600: '#4F46E5',
  indigo500: '#6366F1',
  indigo400: '#818CF8',
  indigo100: '#EEF2FF',
  indigo50: '#F5F7FF',

  // Accents
  successGreen: '#10B981',
  successGreenLight: '#ECFDF5',
  warningAmber: '#F59E0B',
  warningAmberLight: '#FEF3C7',
  errorRed: '#EF4444',
  errorRedLight: '#FEE2E2',
  infoBlue: '#3B82F6',
  infoBlueLight: '#EFF6FF',

  // Neutrals & Surfaces (Slate Scale)
  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748B',
  slate400: '#94A3B8',
  slate300: '#CBD5E1',
  slate200: '#E2E8F0',
  slate100: '#F1F5F9',
  slate50: '#F8FAFC',
  white: '#FFFFFF',
  black: '#000000',

  // Subject Colors
  subjectColors: [
    { name: 'Indigo', hex: '#6366F1' },
    { name: 'Emerald', hex: '#10B981' },
    { name: 'Amber', hex: '#F59E0B' },
    { name: 'Cyan', hex: '#06B6D4' },
    { name: 'Rose', hex: '#F43F5E' },
    { name: 'Purple', hex: '#A855F7' },
    { name: 'Blue', hex: '#3B82F6' },
  ],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  max: 48,
};

export const radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const typography = {
  display: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 38,
  },
  heading: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 31,
  },
  title: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 26,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodyBold: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  bodySmallBold: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '600' as const,
    lineHeight: 16,
  },
};

export interface ThemeColors {
  background: string;
  card: string;
  cardElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;
  info: string;
  infoLight: string;
  tabBar: string;
  tabBarBorder: string;
  isDark: boolean;
}

export const lightTheme: ThemeColors = {
  background: palette.slate50,
  card: palette.white,
  cardElevated: palette.white,
  border: palette.slate200,
  textPrimary: palette.slate900,
  textSecondary: palette.slate600,
  textMuted: palette.slate500,
  primary: palette.indigo600,
  primaryLight: palette.indigo100,
  primaryDark: palette.indigo500,
  success: palette.successGreen,
  successLight: palette.successGreenLight,
  warning: palette.warningAmber,
  warningLight: palette.warningAmberLight,
  error: palette.errorRed,
  errorLight: palette.errorRedLight,
  info: palette.infoBlue,
  infoLight: palette.infoBlueLight,
  tabBar: palette.white,
  tabBarBorder: palette.slate200,
  isDark: false,
};

export const darkTheme: ThemeColors = {
  background: palette.slate900,
  card: palette.slate800,
  cardElevated: palette.slate700,
  border: 'rgba(255, 255, 255, 0.08)',
  textPrimary: palette.slate50,
  textSecondary: palette.slate400,
  textMuted: palette.slate500,
  primary: palette.indigo500,
  primaryLight: 'rgba(99, 102, 241, 0.2)',
  primaryDark: palette.indigo400,
  success: palette.successGreen,
  successLight: 'rgba(16, 185, 129, 0.2)',
  warning: palette.warningAmber,
  warningLight: 'rgba(245, 158, 11, 0.2)',
  error: palette.errorRed,
  errorLight: 'rgba(239, 68, 68, 0.2)',
  info: palette.infoBlue,
  infoLight: 'rgba(59, 130, 246, 0.2)',
  tabBar: palette.slate900,
  tabBarBorder: 'rgba(255, 255, 255, 0.08)',
  isDark: true,
};
