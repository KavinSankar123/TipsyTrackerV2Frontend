export const colors = {
  // Primary background colors (dark mode)
  background: {
    primary: '#0D0D0F',
    secondary: '#1A1A1F',
    tertiary: '#252530',
    card: '#1E1E26',
  },

  // Text colors
  text: {
    primary: '#FFFFFF',
    secondary: '#A0A0A8',
    tertiary: '#6B6B75',
    inverse: '#0D0D0F',
  },

  // Status colors (accessible, high contrast)
  status: {
    safe: '#22C55E',
    safeLight: '#22C55E20',
    warning: '#FACC15',
    warningLight: '#FACC1520',
    danger: '#EF4444',
    dangerLight: '#EF444420',
  },

  // Accent/brand colors
  accent: {
    primary: '#8B5CF6',
    primaryLight: '#8B5CF620',
    secondary: '#06B6D4',
  },

  // UI element colors
  ui: {
    border: '#2A2A35',
    borderLight: '#3A3A45',
    inputBackground: '#1A1A1F',
    placeholder: '#5A5A65',
    disabled: '#404050',
  },

  // Gradients (as arrays for LinearGradient)
  gradients: {
    primary: ['#8B5CF6', '#06B6D4'],
    safe: ['#22C55E', '#16A34A'],
    danger: ['#EF4444', '#DC2626'],
  },
};

export type Colors = typeof colors;
