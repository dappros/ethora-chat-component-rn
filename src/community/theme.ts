import { Platform } from 'react-native';

/**
 * Community palette: deep green, graphite, light neutral ground.
 * Deliberately independent from the chat theme so the section can be
 * restyled for a host brand without touching the chat.
 */
export const palette = {
  green900: '#0E3B2E',
  green800: '#14513D',
  green600: '#1F7A59',
  green100: '#DDEBE4',
  green50: '#EEF5F1',
  graphite900: '#171C1F',
  graphite700: '#2B3236',
  graphite500: '#5C676C',
  graphite400: '#8A9498',
  line: '#E2E7E4',
  ground: '#F3F5F4',
  card: '#FFFFFF',
  amber: '#9A6A12',
  amberBg: '#FBF1DA',
  red: '#A8402F',
  redBg: '#F8E6E2',
  white: '#FFFFFF',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 } as const;

const family = Platform.select({ ios: 'System', default: 'sans-serif' });

export const type = {
  display: {
    fontFamily: family,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
    color: palette.graphite900,
  },
  title: {
    fontFamily: family,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
    color: palette.graphite900,
  },
  headline: {
    fontFamily: family,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
    color: palette.graphite900,
  },
  body: {
    fontFamily: family,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
    color: palette.graphite700,
  },
  caption: {
    fontFamily: family,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
    color: palette.graphite500,
  },
  label: {
    fontFamily: family,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600' as const,
    letterSpacing: 0.4,
    color: palette.graphite500,
  },
};

export const shadow = Platform.select({
  ios: {
    shadowColor: '#10201A',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  default: { elevation: 2 },
})!;
