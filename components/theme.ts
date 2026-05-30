export type AppTheme = ReturnType<typeof buildTheme>;

export const buildTheme = (dark: boolean) => ({
  dark,
  colors: {
    background: dark ? '#101114' : '#F7F4EF',
    surface: dark ? '#1A1C22' : '#FFFFFF',
    surfaceStrong: dark ? '#242733' : '#ECE7DC',
    text: dark ? '#F7F4EF' : '#16171B',
    muted: dark ? '#B8BBC6' : '#626671',
    primary: '#FF5A3D',
    primaryText: '#FFFFFF',
    secondary: '#29A88E',
    accent: '#F7C948',
    danger: '#E5484D',
    border: dark ? '#343744' : '#DED7C8',
    shadow: dark ? '#000000' : '#B9AC97'
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 20
  },
  space: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
    xl: 32
  }
});
