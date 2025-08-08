// App Constants
export const APP_NAME = 'Koinonia Global';

// API Constants
export const YOUTUBE_CHANNEL_ID = 'UCKoinoniaGlobal';
export const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

// YouTube API Configuration
export const YOUTUBE_CONFIG = {
  CHANNEL_ID: 'UCKoinoniaGlobal',
  API_BASE_URL: 'https://www.googleapis.com/youtube/v3',
  DEFAULT_MAX_RESULTS: 20,
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes in milliseconds
} as const;

// Navigation Constants
export const NAVIGATION_ROUTES = {
  VIDEOS: 'Videos',
  EVENTS: 'Events',
  GIVING: 'Giving',
  PRAYER: 'Prayer',
  PROFILE: 'Profile',
  REGISTRATION: 'Registration',
} as const;

// Light Theme Colors (Instagram-inspired)
export const LIGHT_COLORS = {
  primary: '#E4405F',
  secondary: '#833AB4',
  accent: '#F77737',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  surfaceVariant: '#F1F3F4',
  text: '#262626',
  textPrimary: '#262626',
  textSecondary: '#8E8E8E',
  textTertiary: '#C7C7C7',
  border: '#DBDBDB',
  borderLight: '#EFEFEF',
  error: '#ED4956',
  success: '#00C851',
  warning: '#FF8800',
  info: '#17A2B8',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.2)',
  shadow: 'rgba(0, 0, 0, 0.1)',
  gradient: {
    primary: ['#E4405F', '#833AB4'],
    secondary: ['#F77737', '#E4405F'],
    sunset: ['#FF8A80', '#FF5722'],
    ocean: ['#4FC3F7', '#29B6F6'],
  },
} as const;

// Dark Theme Colors
export const DARK_COLORS = {
  primary: '#E4405F',
  secondary: '#833AB4',
  accent: '#F77737',
  background: '#000000',
  surface: '#121212',
  surfaceVariant: '#1E1E1E',
  text: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#A8A8A8',
  textTertiary: '#6A6A6A',
  border: '#262626',
  borderLight: '#3C3C3C',
  error: '#ED4956',
  success: '#00C851',
  warning: '#FF8800',
  info: '#17A2B8',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(255, 255, 255, 0.1)',
  overlayLight: 'rgba(255, 255, 255, 0.05)',
  shadow: 'rgba(255, 255, 255, 0.1)',
  gradient: {
    primary: ['#E4405F', '#833AB4'],
    secondary: ['#F77737', '#E4405F'],
    sunset: ['#FF8A80', '#FF5722'],
    ocean: ['#4FC3F7', '#29B6F6'],
  },
} as const;

// Default to light theme
export const COLORS = LIGHT_COLORS;

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Border Radius
export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

// Typography
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const TYPOGRAPHY = {
  h1: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold' as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold' as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  h4: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500' as const,
    lineHeight: 22,
  },
  body: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'normal' as const,
    lineHeight: 24,
  },
  body2: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'normal' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: FONT_SIZES.sm,
    fontWeight: 'normal' as const,
    lineHeight: 20,
  },
} as const;

// Shadows (Instagram-like)
export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
} as const;

// Animation Durations
export const ANIMATION = {
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
} as const;

// Screen Dimensions
export const SCREEN = {
  padding: SPACING.md,
  headerHeight: 56,
  tabBarHeight: 60,
  statusBarHeight: 44, // iOS default, Android varies
} as const;

// Icon Sizes
export const ICON_SIZES = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Button Heights
export const BUTTON_HEIGHTS = {
  sm: 32,
  md: 44,
  lg: 56,
} as const;

// Input Heights
export const INPUT_HEIGHTS = {
  sm: 36,
  md: 44,
  lg: 52,
} as const;

// Z-Index Layers
export const Z_INDEX = {
  background: -1,
  default: 0,
  content: 1,
  header: 10,
  overlay: 100,
  modal: 1000,
  toast: 2000,
} as const;

// Breakpoints for responsive design
export const BREAKPOINTS = {
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
} as const;

// Common Styles
export const COMMON_STYLES = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContent: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  row: {
    flexDirection: 'row' as const,
  },
  rowCenter: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  rowBetween: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  absoluteFill: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
} as const;
