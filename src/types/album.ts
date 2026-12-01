export type PageOrientation = 'portrait' | 'landscape';
export type PhotoFitMode = 'contain' | 'cover';
export type AlbumTheme = 'white' | 'beige' | 'navy';
export type AlbumFont = 'gothic' | 'serif' | 'handwriting';

export interface CoverInfo {
  title: string;
  subtitle: string;
  author: string;
  date: string;
}

export interface AlbumPage {
  id: string;
  imageDataUrl: string;
  fileName: string;
  width: number;
  height: number;
  title: string;
  description: string;
  createdAt: number;
}

export interface AlbumState {
  albumTitle: string;
  cover: CoverInfo;
  closingMessage: string;
  orientation: PageOrientation;
  fitMode: PhotoFitMode;
  theme: AlbumTheme;
  font: AlbumFont;
  includeCover: boolean;
  pages: AlbumPage[];
}
