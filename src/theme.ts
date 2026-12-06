// Single source of design tokens for the whole app (see design/, "visual direction 02").

export const colors = {
  background: '#F7F7FB',
  card: '#FCFCFE',
  dark: '#12141C',
  primary: '#2B3FE0',
  accent: '#FFB547',
  text: '#12141C',
  textMuted: '#5F6370',
  border: '#E0E2E9',
  segment: '#E8EAF2',
  white: '#FFFFFF',
  danger: '#D93636',
  success: '#0E9F7E',
  pink: '#FF4F64',
  pinkSoft: '#FFF0F2',
  greenSoft: '#E6F6F1',
  yellowSoft: '#FFF4DF',
} as const;

export const categoryColors = {
  volunteering: '#FF6B8A',
  olympiad: '#FFB547',
  hackathon: '#2B3FE0',
  summer: '#0E9F7E',
  research: '#7B5CF0',
  internship: '#7B5CF0',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 32 } as const;

export const radius = { segment: 12, button: 16, card: 19, cardLarge: 24 } as const;

export const fonts = {
  heading: 'Manrope_800ExtraBold',
  headingBold: 'Manrope_700Bold',
  body: 'Inter_400Regular',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

// Black outline with a hard offset shadow: the signature of the design.
const outline = (borderWidth: number, offset: string) => ({
  borderWidth,
  borderColor: colors.dark,
  boxShadow: `${offset} 0px ${colors.dark}`,
});

export const outlines = {
  small: outline(1.5, '2px 2px'),
  medium: outline(1.5, '3px 3px'),
  large: outline(2, '6px 7px'),
} as const;

// Space below scrollable content so the floating tab bar does not cover it.
export const tabBarSpace = 128;

export const minTouch = 44;
