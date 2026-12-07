// GoWheels design tokens — match the Figma "Customer App v3 – Minimal" page.
export const colors = {
  text: '#0B1B3F', // navy — headings & main text
  muted: '#64748B',
  light: '#94A3B8',
  line: '#E2E8F0',
  soft: '#EEF0F4',
  surface: '#F7F8FA',
  segment: '#F1F4F9',
  accent: '#2F5BEA', // brand blue — primary buttons, links, active
  ink: '#2F5BEA',
  accentDark: '#1E3FB8',
  accentLight: '#EEF3FF',
  indigoSoft: '#9DB2F5',
  navy: '#0B1B3F',
  white: '#FFFFFF',
  green: '#059669',
  greenLight: '#ECFDF5',
  orange: '#B45309',
  orangeLight: '#FFF7E6',
  red: '#DC2626',
  redLight: '#FEF2F2',
  amber: '#FFB020',
  dark: '#0B1B3F',
};

// Brand v2: mostly flat colours — gradients only for photos & the logo.
export const gradients = {
  primary: ['#2F5BEA', '#2F5BEA'] as const,
  brand: ['#0B1B3F', '#14285A', '#1A2E63'] as const,
  screen: ['#F7F8FA', '#F7F8FA', '#F7F8FA'] as const,
  photo: ['#EEF3FF', '#E1E8FB', '#D6E0FA'] as const,
  tint: ['#EEF3FF', '#EEF3FF'] as const,
  green: ['#ECFDF5', '#ECFDF5'] as const,
  amber: ['#FFF7E6', '#FFF7E6'] as const,
  red: ['#FEF2F2', '#FEF2F2'] as const,
  banner: ['#0B1B3F', '#14285A', '#1A2E63'] as const,
  dim: ['#4B5468', '#6B7385'] as const,
  logo: ['#3B6BFF', '#1E3FB8'] as const,
};

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 };

export const shadow = {
  card: {
    shadowColor: '#1E3A8A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  button: {
    shadowColor: '#0B1B3F',
    shadowOpacity: 0,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
};
