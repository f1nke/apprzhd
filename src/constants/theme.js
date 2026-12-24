export const LIGHT_COLORS = {
  primary: '#C8102E',
  primaryDark: '#9E0B22',
  primaryLight: '#FCECEF',
  background: '#F5F6F8',
  surface: '#FFFFFF',
  inputBg: '#FFFFFF',
  dark: '#1F2633',
  darkMuted: '#2C3444',
  text: '#1E2128',
  textSecondary: '#5F6672',
  textMuted: '#8B929E',
  border: '#E5E8EE',
  borderLight: '#F0F2F5',
  segmentedBg: '#E5E8EE',
  success: '#2E7D5B',
  successBg: '#EBF6F0',
  warning: '#B7791F',
  warningBg: '#FEF7E6',
  danger: '#C53030',
  dangerBg: '#FDECEC',
  white: '#FFFFFF',
  qrCell: '#1F2633',
  overlay: 'rgba(16, 24, 40, 0.5)',
};

export const DARK_COLORS = {
  primary: '#E63950',
  primaryDark: '#C8102E',
  primaryLight: '#3B1D24',
  background: '#11141A',
  surface: '#1A1F28',
  inputBg: '#232936',
  dark: '#252D3D',
  darkMuted: '#1F2531',
  text: '#F2F4F8',
  textSecondary: '#B3BAC7',
  textMuted: '#7E8796',
  border: '#2D3442',
  borderLight: '#242A36',
  segmentedBg: '#242A36',
  success: '#4CC38A',
  successBg: '#163026',
  warning: '#E6B34B',
  warningBg: '#362A14',
  danger: '#F26B6B',
  dangerBg: '#3A1F22',
  white: '#FFFFFF',
  qrCell: '#1A1F28',
  overlay: 'rgba(0, 0, 0, 0.68)',
};

export const COLORS = LIGHT_COLORS;

export function getColors(themeMode) {
  return themeMode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const SHADOW = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  raised: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
};
