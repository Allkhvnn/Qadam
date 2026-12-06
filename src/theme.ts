// Single source of design tokens for the whole app.

export const colors = {
  background: '#F3F4F9',
  card: '#FCFCFE',
  dark: '#12141C',
  primary: '#2B3FE0',
  accent: '#FFB547',
  text: '#12141C',
  textMuted: '#6B6F80',
  border: '#E4E6EF',
  white: '#FFFFFF',
  danger: '#D93636',
  tabInactive: '#8A8FA3',
} as const;

export const categoryColors = {
  volunteering: '#FF6B8A',
  olympiad: '#FFB547',
  hackathon: '#FFB547',
  summer: '#0E9F7E',
  research: '#7B5CF0',
  internship: '#7B5CF0',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  button: 16,
  card: 24,
  cardLarge: 28,
  pill: 999,
} as const;

export const fonts = {
  heading: 'Manrope_800ExtraBold',
  headingBold: 'Manrope_700Bold',
  body: 'Inter_400Regular',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

export const minTouch = 44;
