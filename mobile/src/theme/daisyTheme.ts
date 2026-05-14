export const daisyTheme = {
  colors: {
    primary:         '#1565C0',
    primaryContent:  '#FFFFFF',
    primaryHover:    '#1976D2',
    primaryFocus:    '#0D47A1',

    secondary:       '#0288D1',
    secondaryContent:'#FFFFFF',

    accent:          '#03A9F4',
    accentContent:   '#FFFFFF',

    base100:         '#FFFFFF',
    base200:         '#EFF6FF',
    base300:         '#E3F2FD',
    baseContent:     '#0C2D6B',

    neutral:         '#BBDEFB',
    neutralContent:  '#0C2D6B',

    info:            '#0288D1',
    infoContent:     '#FFFFFF',

    success:         '#2E7D32',
    successContent:  '#FFFFFF',

    warning:         '#F57F17',
    warningContent:  '#FFFFFF',

    error:           '#C62828',
    errorContent:    '#FFFFFF',

    textPrimary:     '#0C2D6B',
    textSecondary:   '#5B7FA6',
    textTertiary:    '#90CAF9',
    textMuted:       '#BBDEFB',

    softBlue:        '#BBDEFB',
    paleBlue:        '#E3F2FD',
    skyBlue:         '#EFF6FF',
    white:           '#FFFFFF',
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 9999,
  },
  shadow: {
    card: {
      shadowColor: '#1565C0',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 6,
    },
    button: {
      shadowColor: '#1565C0',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    input: {
      shadowColor: '#1565C0',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 2,
    },
  },
  fonts: {
    heading: 'Outfit_700Bold',
    headingXL: 'Outfit_800ExtraBold',
    body: 'PlusJakartaSans_400Regular',
    bodyMedium: 'PlusJakartaSans_500Medium',
    bodySemiBold: 'PlusJakartaSans_600SemiBold',
    bodyBold: 'PlusJakartaSans_700Bold',
  },
  spacing: {
    xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
  },
}

export type DaisyTheme = typeof daisyTheme
export default daisyTheme
