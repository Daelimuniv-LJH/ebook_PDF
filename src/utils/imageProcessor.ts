import type { AlbumPage } from '../types/album';

const MAX_DIMENSION = 2400;
const JPEG_QUALITY = 0.92;

function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`이미지를 불러올 수 없습니다: ${file.name}`));
    };
    img.src = objectUrl;
  });
}

export async function processImageFiles(files: FileList | File[]): Promise<AlbumPage[]> {
  const imageFiles = Array.from(files).filter((file) => file.type.startsWith('image/'));
  const results: AlbumPage[] = [];

  for (const file of imageFiles) {
    try {
      const { img, objectUrl } = await loadImageFromFile(file);
      try {
        const naturalWidth = img.naturalWidth || img.width;
        const naturalHeight = img.naturalHeight || img.height;

        let targetWidth = naturalWidth;
        let targetHeight = naturalHeight;

        if (naturalWidth > MAX_DIMENSION || naturalHeight > MAX_DIMENSION) {
          if (naturalWidth >= naturalHeight) {
            targetWidth = MAX_DIMENSION;
            targetHeight = Math.round((naturalHeight / naturalWidth) * MAX_DIMENSION);
          } else {
            targetHeight = MAX_DIMENSION;
            targetWidth = Math.round((naturalWidth / naturalHeight) * MAX_DIMENSION);
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context unavailable');
        }

        // Fill white background in case PNG/WEBP has transparency
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const imageDataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);

        results.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          imageDataUrl,
          fileName: file.name,
          width: targetWidth,
          height: targetHeight,
          title: '',
          description: '',
          createdAt: Date.now(),
        });
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } catch {
      // Skip unreadable image files gracefully
    }
  }

  return results;
}
