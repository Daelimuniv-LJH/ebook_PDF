import type { AlbumFont } from '../types/album';

export interface FontStyleSpec {
  id: AlbumFont;
  label: string;
  titleFontFamily: string;
  bodyFontFamily: string;
  titleScale: number;
  bodyScale: number;
  titleWeight: number;
  preloadSpecs: string[];
}

export const ALBUM_FONTS: Record<AlbumFont, FontStyleSpec> = {
  gothic: {
    id: 'gothic',
    label: '고딕',
    titleFontFamily: '"Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    bodyFontFamily: '"Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    titleScale: 1,
    bodyScale: 1,
    titleWeight: 700,
    preloadSpecs: [
      '700 42px "Noto Sans KR"',
      '400 28px "Noto Sans KR"',
      '700 42px "Plus Jakarta Sans"',
    ],
  },
  serif: {
    id: 'serif',
    label: '명조',
    titleFontFamily: '"Cormorant Garamond", "Gowun Batang", Georgia, serif',
    bodyFontFamily: '"Gowun Batang", "Cormorant Garamond", Georgia, serif',
    titleScale: 1,
    bodyScale: 1,
    titleWeight: 700,
    preloadSpecs: [
      '700 42px "Gowun Batang"',
      '400 28px "Gowun Batang"',
      '700 42px "Cormorant Garamond"',
    ],
  },
  handwriting: {
    id: 'handwriting',
    label: '손글씨',
    titleFontFamily: '"Nanum Pen Script", "Noto Sans KR", cursive',
    bodyFontFamily: '"Nanum Pen Script", "Noto Sans KR", cursive',
    titleScale: 1.24,
    bodyScale: 1.32,
    titleWeight: 400,
    preloadSpecs: ['400 48px "Nanum Pen Script"', '400 34px "Nanum Pen Script"'],
  },
};

export const FONT_OPTIONS: FontStyleSpec[] = [
  ALBUM_FONTS.gothic,
  ALBUM_FONTS.serif,
  ALBUM_FONTS.handwriting,
];

export async function ensureAlbumFontsLoaded(fontId: AlbumFont): Promise<void> {
  if (!document.fonts) return;
  const spec = ALBUM_FONTS[fontId];
  try {
    await Promise.all(spec.preloadSpecs.map((font) => document.fonts.load(font)));
  } catch {
    // Fallback to document.fonts.ready if individual load rejects
  }
  await document.fonts.ready;
}
