import { Platform } from 'react-native';
import '@/global.css';

/**
 * Reusable Theme Tokens for RoadGuardian
 * Modern, Minimal, and Professional Design System
 */

export const Colors = {
  light: {
    // Brand & Principal Colors
    primary: '#0274DF',
    primaryPressed: '#015BB0',
    accent: '#5856D6',
    
    // Core Layout
    background: '#FFFFFF',
    backgroundElement: '#F0F2F5', // Light card elements
    backgroundSelected: '#E4E7EC', // Border & divider lines
    
    // Text Semantic Hierarchy
    text: '#111827',
    textSecondary: '#4B5563',
    textPlaceholder: '#9CA3AF',
    
    // Status Semantics
    success: '#34C759',
    warning: '#FF9500',
    danger: '#FF3B30',
    info: '#007AFF',
    
    // Translucents & Overlays
    overlay: 'rgba(0, 0, 0, 0.4)',
    glassBackground: 'rgba(255, 255, 255, 0.75)',
  },
  dark: {
    // Brand & Principal Colors
    primary: '#0274DF',
    primaryPressed: '#3394F5',
    accent: '#7D7AFF',
    
    // Core Layout
    background: '#090A0C',
    backgroundElement: '#18191D', // Dark card elements
    backgroundSelected: '#292B32', // Border & divider lines
    
    // Text Semantic Hierarchy
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    textPlaceholder: '#4B5563',
    
    // Status Semantics
    success: '#30D158',
    warning: '#FF9F0A',
    danger: '#FF453A',
    info: '#64D2FF',
    
    // Translucents & Overlays
    overlay: 'rgba(0, 0, 0, 0.7)',
    glassBackground: 'rgba(24, 25, 29, 0.75)',
  },
} as const;

export type ThemeMode = 'light' | 'dark';
export type ThemeColor = keyof typeof Colors.light;

// Spacing System (8pt Grid)
export const Spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  huge: 32,
  jumbo: 48,
  mega: 64,
  
  // Legacy mappings for backwards compatibility
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

// Typography System
export const Typography = {
  sizes: {
    caption: 12,
    body: 14,
    bodyLarge: 16,
    subheading: 18,
    heading: 22,
    title: 28,
    jumbo: 42,
  },
  lineHeights: {
    caption: 16,
    body: 20,
    bodyLarge: 24,
    subheading: 26,
    heading: 30,
    title: 36,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
  fonts: Platform.select({
    ios: {
      sans: 'System',
      mono: 'Courier New',
    },
    android: {
      sans: 'sans-serif',
      mono: 'monospace',
    },
    default: {
      sans: 'normal',
      mono: 'monospace',
    },
  }),
};

// Rounded Border Radius System
export const BorderRadius = {
  none: 0,
  small: 8,
  medium: 12,
  large: 16,
  xlarge: 24,
  round: 9999,
} as const;

// Shadows & Elevation System
export const Shadows = {
  light: {
    small: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    large: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  dark: {
    small: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 6,
    },
    large: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.5,
      shadowRadius: 16,
      elevation: 12,
    },
  },
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
