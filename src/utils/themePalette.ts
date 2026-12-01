import type { AlbumTheme } from '../types/album';

export interface ThemePalette {
  id: AlbumTheme;
  label: string;
  swatchHex: string;
  pageBg: string;
  matBg: string;
  border: string;
  hairline: string;
  divider: string;
  photoStroke: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  placeholderClass: string;
}

export const ALBUM_THEMES: Record<AlbumTheme, ThemePalette> = {
  white: {
    id: 'white',
    label: '흰색 (깔끔)',
    swatchHex: '#FFFFFF',
    pageBg: '#FFFFFF',
    matBg: '#FAFAFA',
    border: '#E4E4E7',
    hairline: '#F0F0F2',
    divider: '#D4D4D8',
    photoStroke: 'rgba(24, 24, 27, 0.08)',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    placeholderClass: 'placeholder:text-zinc-300',
  },
  beige: {
    id: 'beige',
    label: '베이지 (따뜻한 종이)',
    swatchHex: '#F5EFE6',
    pageBg: '#F5EFE6',
    matBg: '#EDE4D6',
    border: '#DFD3C1',
    hairline: '#E6DAC8',
    divider: '#CBBBA4',
    photoStroke: 'rgba(44, 34, 30, 0.1)',
    textPrimary: '#2C221E',
    textSecondary: '#5C4D43',
    textMuted: '#7D6D61',
    placeholderClass: 'placeholder:text-[#B5A595]',
  },
  navy: {
    id: 'navy',
    label: '네이비 (차분함)',
    swatchHex: '#131E33',
    pageBg: '#131E33',
    matBg: '#1B2942',
    border: '#2B3B5C',
    hairline: '#233250',
    divider: '#384D75',
    photoStroke: 'rgba(244, 246, 250, 0.14)',
    textPrimary: '#F4F6FA',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    placeholderClass: 'placeholder:text-[#576B91]',
  },
};

export const THEME_OPTIONS: ThemePalette[] = [
  ALBUM_THEMES.white,
  ALBUM_THEMES.beige,
  ALBUM_THEMES.navy,
];
