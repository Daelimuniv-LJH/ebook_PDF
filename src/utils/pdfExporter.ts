import { jsPDF } from 'jspdf';
import type { AlbumPage, AlbumState } from '../types/album';
import { ALBUM_THEMES } from './themePalette';
import { ALBUM_FONTS, ensureAlbumFontsLoaded } from './fontPalette';

const A4_MM = {
  portrait: { width: 210, height: 297 },
  landscape: { width: 297, height: 210 },
};

// High-resolution 200 DPI canvas dimensions for A4
const CANVAS_PX = {
  portrait: { width: 1654, height: 2339 },
  landscape: { width: 2339, height: 1654 },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 렌더링할 수 없습니다.'));
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  if (!text.trim()) return [];
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (lines.length >= maxLines) break;
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }

    let currentLine = '';
    const chars = Array.from(paragraph);

    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine.length > 0) {
        const lastSpace = currentLine.lastIndexOf(' ');
        if (lastSpace > currentLine.length * 0.55 && char !== ' ') {
          const splitPart = currentLine.slice(0, lastSpace);
          const remainder = currentLine.slice(lastSpace + 1);
          lines.push(splitPart);
          currentLine = remainder + char;
        } else {
          lines.push(currentLine);
          currentLine = char === ' ' ? '' : char;
        }
        if (lines.length >= maxLines) break;
      } else {
        currentLine = testLine;
      }
    }

    if (lines.length < maxLines && currentLine.length > 0) {
      lines.push(currentLine);
    }
  }

  if (lines.length === maxLines && paragraphs.join(' ').length > lines.join('').length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 1 ? `${last.slice(0, -1)}…` : '…';
  }

  return lines;
}

function renderCoverCanvas(state: AlbumState): HTMLCanvasElement {
  const palette = ALBUM_THEMES[state.theme ?? 'white'];
  const fontSpec = ALBUM_FONTS[state.font ?? 'serif'];
  const { width, height } = CANVAS_PX[state.orientation];
  const isPortrait = state.orientation === 'portrait';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Page background
  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle archival frame
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(
    Math.round(width * 0.06),
    Math.round(height * 0.06),
    Math.round(width * 0.88),
    Math.round(height * 0.88)
  );

  const marginX = Math.round(width * 0.13);
  const maxWidth = width - marginX * 2;
  const centerX = width / 2;

  const title = (state.cover?.title || state.albumTitle || '').trim() || '나의 사진 앨범';
  const subtitle = (state.cover?.subtitle || '').trim();
  const author = (state.cover?.author || '').trim();
  const date = (state.cover?.date || '').trim();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Prominent Album Title
  const titleFontSize = Math.round((isPortrait ? 104 : 96) * fontSpec.titleScale);
  const titleLineHeight = Math.round((isPortrait ? 132 : 122) * Math.max(1, fontSpec.titleScale * 0.92));
  const titleFontStr = `${fontSpec.titleWeight} ${titleFontSize}px ${fontSpec.titleFontFamily}`;
  ctx.font = titleFontStr;
  const titleLines = wrapText(ctx, title, maxWidth, 3);

  // Subtitle lines
  const subFontSize = Math.round((isPortrait ? 44 : 40) * fontSpec.bodyScale);
  const subLineHeight = Math.round((isPortrait ? 60 : 54) * Math.max(1, fontSpec.bodyScale * 0.9));
  const subFontStr = `400 ${subFontSize}px ${fontSpec.bodyFontFamily}`;
  ctx.font = subFontStr;
  const subLines = subtitle ? wrapText(ctx, subtitle, maxWidth, 2) : [];

  const titleBlockH = titleLines.length * titleLineHeight;
  const subGap = subLines.length > 0 ? 34 : 0;
  const subBlockH = subLines.length * subLineHeight;
  const dividerGap = 68;
  const metaGap = 64;

  const hasMeta = Boolean(author || date);
  const metaBlockH = hasMeta ? 96 : 0;
  const totalBlockH = titleBlockH + subGap + subBlockH + dividerGap + metaGap + metaBlockH;

  let cursorY = Math.max(height * 0.18, (height - totalBlockH) / 2) + titleLineHeight / 2;

  // Draw Title
  ctx.fillStyle = palette.textPrimary;
  ctx.font = titleFontStr;
  for (const line of titleLines) {
    ctx.fillText(line, centerX, cursorY);
    cursorY += titleLineHeight;
  }

  // Draw Subtitle
  if (subLines.length > 0) {
    cursorY += subGap - titleLineHeight / 2 + subLineHeight / 2;
    ctx.fillStyle = palette.textSecondary;
    ctx.font = subFontStr;
    for (const line of subLines) {
      ctx.fillText(line, centerX, cursorY);
      cursorY += subLineHeight;
    }
    cursorY -= subLineHeight / 2;
  } else {
    cursorY -= titleLineHeight / 2;
  }

  // Divider line
  const dividerY = cursorY + dividerGap;
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 72, dividerY);
  ctx.lineTo(centerX + 72, dividerY);
  ctx.stroke();

  // Draw Name (Author) & Date prominently
  let metaY = dividerY + metaGap;
  if (author) {
    const authorSize = Math.round((isPortrait ? 40 : 36) * fontSpec.bodyScale);
    ctx.fillStyle = palette.textPrimary;
    ctx.font = `${fontSpec.titleWeight} ${authorSize}px ${fontSpec.bodyFontFamily}`;
    ctx.fillText(author, centerX, metaY);
    metaY += 56;
  }
  if (date) {
    const dateSize = Math.round((isPortrait ? 34 : 32) * (fontSpec.id === 'handwriting' ? 1.18 : 1));
    ctx.fillStyle = palette.textSecondary;
    ctx.font = `400 ${dateSize}px ${fontSpec.bodyFontFamily}`;
    ctx.fillText(date, centerX, metaY);
  }

  return canvas;
}

async function renderPageCanvas(
  page: AlbumPage,
  pageIndex: number,
  totalPages: number,
  state: AlbumState
): Promise<HTMLCanvasElement> {
  const palette = ALBUM_THEMES[state.theme ?? 'white'];
  const fontSpec = ALBUM_FONTS[state.font ?? 'serif'];
  const { width, height } = CANVAS_PX[state.orientation];
  const isPortrait = state.orientation === 'portrait';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Archival paper background
  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  const marginX = isPortrait ? 130 : 150;
  const topHeaderY = isPortrait ? 92 : 80;
  const bottomMargin = isPortrait ? 105 : 88;
  const contentWidth = width - marginX * 2;
  const headerTitle = (state.cover?.title || state.albumTitle || '').trim();

  // Running top bar: Album Title (left) & Page Number (right)
  ctx.textBaseline = 'middle';
  if (headerTitle) {
    ctx.fillStyle = palette.textMuted;
    ctx.textAlign = 'left';
    ctx.font = `500 ${Math.round(24 * (fontSpec.id === 'handwriting' ? 1.2 : 1))}px ${fontSpec.bodyFontFamily}`;
    ctx.fillText(headerTitle, marginX, topHeaderY);
  }

  ctx.fillStyle = palette.textMuted;
  ctx.textAlign = 'right';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  const pageLabel = `${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
  ctx.fillText(pageLabel, width - marginX, topHeaderY);

  // Subtle hairline under header
  ctx.strokeStyle = palette.hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginX, topHeaderY + 34);
  ctx.lineTo(width - marginX, topHeaderY + 34);
  ctx.stroke();

  // Compute caption height using selected font
  const hasTitle = page.title.trim().length > 0;
  const hasDesc = page.description.trim().length > 0;

  const titleFontSize = Math.round(42 * fontSpec.titleScale);
  const titleLineHeight = Math.round(56 * Math.max(1, fontSpec.titleScale * 0.92));
  const titleFontStr = `${fontSpec.titleWeight} ${titleFontSize}px ${fontSpec.titleFontFamily}`;
  ctx.font = titleFontStr;
  const titleLines = hasTitle ? wrapText(ctx, page.title.trim(), contentWidth, 2) : [];

  const descFontSize = Math.round(27 * fontSpec.bodyScale);
  const descLineHeight = Math.round(42 * Math.max(1, fontSpec.bodyScale * 0.88));
  const descFontStr = `400 ${descFontSize}px ${fontSpec.bodyFontFamily}`;
  ctx.font = descFontStr;
  const descLines = hasDesc ? wrapText(ctx, page.description.trim(), contentWidth, isPortrait ? 5 : 4) : [];

  const captionGap = titleLines.length > 0 && descLines.length > 0 ? 18 : 0;
  const captionBlockHeight =
    titleLines.length * titleLineHeight +
    captionGap +
    descLines.length * descLineHeight;

  const photoTop = topHeaderY + 72;
  const captionTopGap = captionBlockHeight > 0 ? (isPortrait ? 56 : 42) : 0;
  const availablePhotoHeight =
    height - bottomMargin - captionBlockHeight - captionTopGap - photoTop;

  // Draw the photo inside the frame
  const img = await loadImage(page.imageDataUrl);
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;

  const frameX = marginX;
  const frameY = photoTop;
  const frameW = contentWidth;
  const frameH = Math.max(300, availablePhotoHeight);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (state.fitMode === 'cover') {
    ctx.beginPath();
    ctx.rect(frameX, frameY, frameW, frameH);
    ctx.clip();

    const scale = Math.max(frameW / imgW, frameH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = frameX + (frameW - drawW) / 2;
    const drawY = frameY + (frameH - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = palette.photoStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
  } else {
    const scale = Math.min(frameW / imgW, frameH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = frameX + (frameW - drawW) / 2;
    const drawY = frameY + (frameH - drawH) / 2;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = palette.photoStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(drawX, drawY, drawW, drawH);
  }

  // Draw Title & Description below photo
  let cursorY = frameY + frameH + captionTopGap;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (titleLines.length > 0) {
    ctx.fillStyle = palette.textPrimary;
    ctx.font = titleFontStr;
    for (const line of titleLines) {
      ctx.fillText(line, marginX, cursorY);
      cursorY += titleLineHeight;
    }
    cursorY += captionGap;
  }

  if (descLines.length > 0) {
    ctx.fillStyle = palette.textSecondary;
    ctx.font = descFontStr;
    for (const line of descLines) {
      ctx.fillText(line, marginX, cursorY);
      cursorY += descLineHeight;
    }
  }

  return canvas;
}

function renderClosingCanvas(state: AlbumState): HTMLCanvasElement {
  const palette = ALBUM_THEMES[state.theme ?? 'white'];
  const fontSpec = ALBUM_FONTS[state.font ?? 'serif'];
  const { width, height } = CANVAS_PX[state.orientation];
  const isPortrait = state.orientation === 'portrait';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = palette.pageBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle archival frame matching cover
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(
    Math.round(width * 0.06),
    Math.round(height * 0.06),
    Math.round(width * 0.88),
    Math.round(height * 0.88)
  );

  const marginX = Math.round(width * 0.14);
  const maxWidth = width - marginX * 2;
  const centerX = width / 2;

  const message = (state.closingMessage || '').trim() || '소중한 순간들을 함께 기억하며';
  const author = (state.cover?.author || '').trim();
  const date = (state.cover?.date || '').trim();
  const title = (state.cover?.title || state.albumTitle || '').trim();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const msgFontSize = Math.round((isPortrait ? 48 : 44) * fontSpec.bodyScale);
  const msgLineHeight = Math.round((isPortrait ? 78 : 70) * Math.max(1, fontSpec.bodyScale * 0.88));
  ctx.font = `400 ${msgFontSize}px ${fontSpec.bodyFontFamily}`;
  const msgLines = wrapText(ctx, message, maxWidth, isPortrait ? 10 : 7);

  const totalMsgHeight = msgLines.length * msgLineHeight;
  const startY = height * 0.48 - totalMsgHeight / 2 + msgLineHeight / 2;

  ctx.fillStyle = palette.textPrimary;
  for (let i = 0; i < msgLines.length; i++) {
    ctx.fillText(msgLines[i], centerX, startY + i * msgLineHeight);
  }

  const colophonParts = [title, author, date].filter(Boolean);
  if (colophonParts.length > 0) {
    const divY = startY + msgLines.length * msgLineHeight + 28;
    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 48, divY);
    ctx.lineTo(centerX + 48, divY);
    ctx.stroke();

    const colophonSize = Math.round(26 * (fontSpec.id === 'handwriting' ? 1.2 : 1));
    ctx.fillStyle = palette.textMuted;
    ctx.font = `400 ${colophonSize}px ${fontSpec.bodyFontFamily}`;
    ctx.fillText(colophonParts.join(' · '), centerX, divY + 56);
  }

  return canvas;
}

export async function exportAlbumToPdf(
  state: AlbumState,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  if (state.pages.length === 0) return;

  await ensureAlbumFontsLoaded(state.font ?? 'serif');

  const mmSize = A4_MM[state.orientation];
  const pdf = new jsPDF({
    orientation: state.orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // Always export: 1 Cover Page + N Photo Pages + 1 Closing Page
  const totalSteps = state.pages.length + 2;
  let step = 0;

  // 1. First Page: Cover
  onProgress?.(step + 1, totalSteps);
  const coverCanvas = renderCoverCanvas(state);
  const coverData = coverCanvas.toDataURL('image/jpeg', 0.94);
  pdf.addImage(coverData, 'JPEG', 0, 0, mmSize.width, mmSize.height, undefined, 'FAST');
  step += 1;

  // 2. Middle Pages: Single Photo Per Page
  for (let i = 0; i < state.pages.length; i++) {
    pdf.addPage('a4', state.orientation);
    onProgress?.(step + 1, totalSteps);
    const pageCanvas = await renderPageCanvas(state.pages[i], i, state.pages.length, state);
    const pageData = pageCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(pageData, 'JPEG', 0, 0, mmSize.width, mmSize.height, undefined, 'FAST');
    step += 1;
  }

  // 3. Last Page: Closing Message
  pdf.addPage('a4', state.orientation);
  onProgress?.(step + 1, totalSteps);
  const closingCanvas = renderClosingCanvas(state);
  const closingData = closingCanvas.toDataURL('image/jpeg', 0.94);
  pdf.addImage(closingData, 'JPEG', 0, 0, mmSize.width, mmSize.height, undefined, 'FAST');

  const rawTitle = (state.cover?.title || state.albumTitle || '').trim() || '사진_앨범';
  const safeName = rawTitle.replace(/[\\/:*?"<>|]/g, '_');
  pdf.save(`${safeName}.pdf`);
}

export async function exportSlideToPng(
  state: AlbumState,
  slideIndex: number
): Promise<void> {
  if (state.pages.length === 0) return;

  await ensureAlbumFontsLoaded(state.font ?? 'serif');

  const totalSlides = state.pages.length + 2;
  const safeSlide = Math.min(Math.max(0, slideIndex), totalSlides - 1);

  let canvas: HTMLCanvasElement;
  let suffix: string;

  if (safeSlide === 0) {
    canvas = renderCoverCanvas(state);
    suffix = '표지';
  } else if (safeSlide === totalSlides - 1) {
    canvas = renderClosingCanvas(state);
    suffix = '마무리';
  } else {
    const photoIndex = safeSlide - 1;
    canvas = await renderPageCanvas(
      state.pages[photoIndex],
      photoIndex,
      state.pages.length,
      state
    );
    suffix = String(photoIndex + 1).padStart(2, '0');
  }

  const rawTitle = (state.cover?.title || state.albumTitle || '').trim() || '사진_앨범';
  const safeName = rawTitle.replace(/[\\/:*?"<>|]/g, '_');

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${safeName}_${suffix}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
