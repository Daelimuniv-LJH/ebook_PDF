import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Upload,
  ImageDown,
  Loader2,
} from 'lucide-react';
import type {
  AlbumFont,
  AlbumState,
  AlbumTheme,
  CoverInfo,
  PageOrientation,
  PhotoFitMode,
} from '../types/album';
import { ALBUM_THEMES, THEME_OPTIONS } from '../utils/themePalette';
import { ALBUM_FONTS, FONT_OPTIONS } from '../utils/fontPalette';

interface AlbumWorkspaceProps {
  state: AlbumState;
  currentIndex: number;
  isProcessing: boolean;
  isExportingPng: boolean;
  showResetConfirm: boolean;
  onSelectIndex: (index: number) => void;
  onUpdateCover: (patch: Partial<CoverInfo>) => void;
  onUpdateClosingMessage: (message: string) => void;
  onUpdateOrientation: (orientation: PageOrientation) => void;
  onUpdateFitMode: (fitMode: PhotoFitMode) => void;
  onUpdateTheme: (theme: AlbumTheme) => void;
  onUpdateFont: (font: AlbumFont) => void;
  onExportPng: (slideIndex: number) => void;
  onUpdatePage: (id: string, patch: { title?: string; description?: string }) => void;
  onMovePage: (photoIndex: number, direction: -1 | 1) => void;
  onDeletePage: (photoIndex: number) => void;
  onTriggerUpload: () => void;
  onDropFiles: (files: FileList) => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
}

export const AlbumWorkspace: React.FC<AlbumWorkspaceProps> = ({
  state,
  currentIndex,
  isProcessing,
  isExportingPng,
  showResetConfirm,
  onSelectIndex,
  onUpdateCover,
  onUpdateClosingMessage,
  onUpdateOrientation,
  onUpdateFitMode,
  onUpdateTheme,
  onUpdateFont,
  onExportPng,
  onUpdatePage,
  onMovePage,
  onDeletePage,
  onTriggerUpload,
  onDropFiles,
  onConfirmReset,
  onCancelReset,
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const activeThumbRef = useRef<HTMLButtonElement>(null);

  const totalPhotos = state.pages.length;
  // Slide 0 = 표지, Slides 1..totalPhotos = 사진, Slide totalPhotos+1 = 마무리
  const totalSlides = totalPhotos + 2;
  const safeSlideIndex = Math.min(Math.max(0, currentIndex), totalSlides - 1);

  const isCoverSlide = safeSlideIndex === 0;
  const isClosingSlide = safeSlideIndex === totalSlides - 1;
  const isPhotoSlide = !isCoverSlide && !isClosingSlide;
  const photoIndex = safeSlideIndex - 1;
  const currentPage = isPhotoSlide ? state.pages[photoIndex] : null;

  const isFirstSlide = safeSlideIndex === 0;
  const isLastSlide = safeSlideIndex === totalSlides - 1;
  const isPortrait = state.orientation === 'portrait';
  const palette = ALBUM_THEMES[state.theme ?? 'white'];
  const fontSpec = ALBUM_FONTS[state.font ?? 'serif'];
  const isHandwriting = fontSpec.id === 'handwriting';

  const albumTitleDisplay = (state.cover?.title || state.albumTitle || '').trim();

  // Keyboard navigation (Left / Right arrows when not typing in input/textarea)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft' && safeSlideIndex > 0) {
        e.preventDefault();
        onSelectIndex(safeSlideIndex - 1);
      } else if (e.key === 'ArrowRight' && safeSlideIndex < totalSlides - 1) {
        e.preventDefault();
        onSelectIndex(safeSlideIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeSlideIndex, totalSlides, onSelectIndex]);

  // Keep active thumbnail visible in horizontal filmstrip
  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [safeSlideIndex]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.currentTarget === e.target) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropFiles(e.dataTransfer.files);
    }
  };

  if (totalPhotos === 0) return null;

  const slideLabel = isCoverSlide
    ? `표지 · 1 / ${totalSlides}`
    : isClosingSlide
      ? `마무리 · ${totalSlides} / ${totalSlides}`
      : `사진 ${photoIndex + 1} / ${totalPhotos}`;

  return (
    <main
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative min-h-[calc(100vh-4rem)] pb-14"
    >
      {/* Drag-and-Drop Overlay for adding more photos */}
      {isDraggingOver && (
        <div className="fixed inset-0 z-40 bg-zinc-900/30 backdrop-blur-[2px] flex items-center justify-center p-6 pointer-events-none">
          <div className="bg-white border border-zinc-300 rounded-2xl px-10 py-8 shadow-xl flex flex-col items-center text-center">
            <Upload className="w-8 h-8 text-zinc-900 mb-3" aria-hidden="true" />
            <p className="text-base font-semibold text-zinc-900">
              여기에 사진을 놓으면 앨범에 추가됩니다
            </p>
            <p className="text-sm text-zinc-500 mt-1">
              현재 {totalPhotos}번째 사진 뒤에 이어서 배치됩니다
            </p>
          </div>
        </div>
      )}

      {/* Inline Reset Confirmation Banner */}
      {showResetConfirm && (
        <div className="bg-white border-b border-zinc-200">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-zinc-800">
              현재 작업 중인 앨범의 모든 사진({totalPhotos}장)과 내용을 비우고 새 앨범을 시작할까요?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onCancelReset}
                className="px-3.5 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                취소
              </button>
              <button
                type="button"
                onClick={onConfirmReset}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                모두 비우기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace Settings Toolbar */}
      <section aria-label="앨범 설정" className="bg-white border-b border-zinc-200/80">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Album Title Input + Total Count */}
          <div className="flex items-center gap-4 min-w-0 flex-1 max-w-md">
            <label htmlFor="album-title-input" className="sr-only">
              앨범 제목
            </label>
            <input
              id="album-title-input"
              type="text"
              value={state.cover?.title ?? state.albumTitle}
              onChange={(e) => onUpdateCover({ title: e.target.value })}
              placeholder="앨범 제목을 입력하세요 (PDF 파일명)"
              className="w-full bg-transparent text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border-b border-transparent hover:border-zinc-300 focus:border-zinc-900 focus:outline-none py-1 transition-colors"
            />
            <span className="text-xs text-zinc-500 font-tabular whitespace-nowrap shrink-0">
              사진 {totalPhotos}장 · 총 {totalSlides}쪽
            </span>
          </div>

          {/* Layout & PDF Options */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Font Segmented Control (3 buttons: 고딕 / 명조 / 손글씨) */}
            <div
              role="group"
              aria-label="앨범 글꼴"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              {FONT_OPTIONS.map((option) => {
                const isSelected = (state.font ?? 'serif') === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onUpdateFont(option.id)}
                    style={{ fontFamily: option.titleFontFamily }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {/* Color Mood Segmented Control (3 buttons) */}
            <div
              role="group"
              aria-label="앨범 색 분위기"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              {THEME_OPTIONS.map((option) => {
                const isSelected = (state.theme ?? 'white') === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onUpdateTheme(option.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-[3px] border border-zinc-300 shrink-0"
                      style={{ backgroundColor: option.swatchHex }}
                      aria-hidden="true"
                    />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Orientation Segmented Control */}
            <div
              role="group"
              aria-label="PDF 페이지 방향"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onUpdateOrientation('portrait')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isPortrait
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                A4 세로
              </button>
              <button
                type="button"
                onClick={() => onUpdateOrientation('landscape')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !isPortrait
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                A4 가로
              </button>
            </div>

            {/* Fit Mode Segmented Control */}
            <div
              role="group"
              aria-label="사진 배치 방식"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onUpdateFitMode('contain')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.fitMode === 'contain'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                원본 비율
              </button>
              <button
                type="button"
                onClick={() => onUpdateFitMode('cover')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.fitMode === 'cover'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                프레임 채움
              </button>
            </div>

            {/* Mobile quick upload button */}
            <button
              type="button"
              onClick={onTriggerUpload}
              disabled={isProcessing}
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg hover:bg-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>사진 추가</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Single-Page Album Stage */}
      <section
        aria-label="앨범 페이지 편집 및 미리보기"
        className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8"
      >
        <div className="flex items-center justify-center gap-4 lg:gap-8">
          {/* Desktop Left Previous Button */}
          <button
            type="button"
            onClick={() => onSelectIndex(safeSlideIndex - 1)}
            disabled={isFirstSlide}
            aria-label="이전 페이지"
            className="hidden md:inline-flex flex-col items-center justify-center w-14 h-20 rounded-xl bg-white border border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50 disabled:opacity-30 disabled:pointer-events-none transition-all shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-medium mt-1">이전</span>
          </button>

          {/* Archival Album Sheet: Cover / Photo Page / Closing Page */}
          {isCoverSlide && (
            <article
              key="album-cover-sheet"
              style={{
                backgroundColor: palette.pageBg,
                borderColor: palette.border,
              }}
              className={`border shadow-[0_12px_36px_-10px_rgba(0,0,0,0.12)] flex flex-col transition-colors duration-200 ${
                isPortrait
                  ? 'w-full max-w-[560px] min-h-[640px] sm:min-h-[740px] p-6 sm:p-10'
                  : 'w-full max-w-[820px] min-h-[520px] sm:min-h-[580px] p-6 sm:p-10'
              }`}
            >
              <div
                style={{ borderColor: palette.border }}
                className="flex-1 border flex flex-col items-center justify-center text-center px-6 sm:px-12 py-10 transition-colors duration-200"
              >
                <span
                  style={{ color: palette.textMuted }}
                  className="text-xs font-medium tracking-wide mb-6 transition-colors duration-200"
                >
                  앨범 표지
                </span>

                {/* Large Cover Title */}
                <label htmlFor="cover-title-input" className="sr-only">
                  표지 제목
                </label>
                <textarea
                  id="cover-title-input"
                  rows={2}
                  value={state.cover.title}
                  onChange={(e) => onUpdateCover({ title: e.target.value })}
                  placeholder="앨범 제목을 입력하세요"
                  style={{
                    color: palette.textPrimary,
                    fontFamily: fontSpec.titleFontFamily,
                    fontWeight: fontSpec.titleWeight,
                  }}
                  className={`w-full ${
                    isHandwriting ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'
                  } ${palette.placeholderClass} text-center leading-[1.2] bg-transparent border-b border-transparent focus:border-current focus:outline-none resize-none pb-2 transition-colors`}
                />

                {/* Large Cover Subtitle */}
                <label htmlFor="cover-subtitle-input" className="sr-only">
                  표지 부제
                </label>
                <input
                  id="cover-subtitle-input"
                  type="text"
                  value={state.cover.subtitle}
                  onChange={(e) => onUpdateCover({ subtitle: e.target.value })}
                  placeholder="부제를 입력하세요 (예: 함께 걸었던 계절의 기록)"
                  style={{
                    color: palette.textSecondary,
                    fontFamily: fontSpec.bodyFontFamily,
                  }}
                  className={`w-full mt-4 ${
                    isHandwriting ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'
                  } ${palette.placeholderClass} text-center bg-transparent border-b border-transparent focus:border-current focus:outline-none py-1.5 transition-colors`}
                />

                {/* Divider */}
                <div
                  style={{ backgroundColor: palette.divider }}
                  className="w-16 h-px my-8 transition-colors duration-200"
                  aria-hidden="true"
                />

                {/* Prominent Name (Author) & Date */}
                <div className="w-full max-w-sm space-y-3">
                  <div>
                    <label htmlFor="cover-author-input" className="sr-only">
                      이름
                    </label>
                    <input
                      id="cover-author-input"
                      type="text"
                      value={state.cover.author}
                      onChange={(e) => onUpdateCover({ author: e.target.value })}
                      placeholder="이름 (지은이 / 만든이)"
                      style={{
                        color: palette.textPrimary,
                        fontFamily: fontSpec.bodyFontFamily,
                        fontWeight: fontSpec.titleWeight,
                      }}
                      className={`w-full ${
                        isHandwriting ? 'text-xl sm:text-2xl' : 'text-base sm:text-xl'
                      } ${palette.placeholderClass} text-center bg-transparent border-b border-transparent focus:border-current focus:outline-none py-1 transition-colors`}
                    />
                  </div>
                  <div>
                    <label htmlFor="cover-date-input" className="sr-only">
                      날짜
                    </label>
                    <input
                      id="cover-date-input"
                      type="text"
                      value={state.cover.date}
                      onChange={(e) => onUpdateCover({ date: e.target.value })}
                      placeholder="날짜 (예: 2026. 11. 30)"
                      style={{
                        color: palette.textSecondary,
                        fontFamily: fontSpec.bodyFontFamily,
                      }}
                      className={`w-full font-tabular ${
                        isHandwriting ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                      } ${palette.placeholderClass} text-center bg-transparent border-b border-transparent focus:border-current focus:outline-none py-1 transition-colors`}
                    />
                  </div>
                </div>
              </div>
            </article>
          )}

          {isPhotoSlide && currentPage && (
            <article
              key={currentPage.id}
              style={{
                backgroundColor: palette.pageBg,
                borderColor: palette.border,
              }}
              className={`border shadow-[0_12px_36px_-10px_rgba(0,0,0,0.12)] flex flex-col transition-colors duration-200 ${
                isPortrait
                  ? 'w-full max-w-[560px] min-h-[640px] sm:min-h-[740px] p-6 sm:p-10'
                  : 'w-full max-w-[820px] min-h-[520px] sm:min-h-[580px] p-6 sm:p-10'
              }`}
            >
              {/* Running Page Header */}
              <div
                style={{
                  borderColor: palette.hairline,
                  color: palette.textMuted,
                }}
                className="flex items-center justify-between gap-4 pb-3 border-b text-xs transition-colors duration-200"
              >
                <span
                  style={{ fontFamily: fontSpec.bodyFontFamily }}
                  className={`truncate ${isHandwriting ? 'text-sm' : 'text-xs'}`}
                >
                  {albumTitleDisplay || '모노그래프 사진 앨범'}
                </span>
                <span className="font-tabular shrink-0">
                  {String(photoIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalPhotos).padStart(2, '0')}
                </span>
              </div>

              {/* Single Photo Display Frame (Preserved Unchanged) */}
              <div
                style={{ backgroundColor: palette.matBg }}
                className={`my-5 sm:my-6 w-full flex-1 flex items-center justify-center overflow-hidden transition-colors duration-200 ${
                  isPortrait ? 'h-[340px] sm:h-[430px]' : 'h-[260px] sm:h-[330px]'
                }`}
              >
                <img
                  src={currentPage.imageDataUrl}
                  alt={currentPage.title.trim() || `${photoIndex + 1}번째 앨범 사진`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${
                    state.fitMode === 'cover' ? 'object-cover' : 'object-contain'
                  }`}
                />
              </div>

              {/* Title & Description Editorial Inputs */}
              <div className="pt-1 space-y-2.5">
                <div>
                  <label htmlFor={`page-title-${currentPage.id}`} className="sr-only">
                    사진 제목
                  </label>
                  <input
                    id={`page-title-${currentPage.id}`}
                    type="text"
                    value={currentPage.title}
                    onChange={(e) => onUpdatePage(currentPage.id, { title: e.target.value })}
                    placeholder="사진 제목을 입력하세요"
                    style={{
                      color: palette.textPrimary,
                      fontFamily: fontSpec.titleFontFamily,
                      fontWeight: fontSpec.titleWeight,
                    }}
                    className={`w-full ${
                      isHandwriting ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                    } ${palette.placeholderClass} bg-transparent border-b border-transparent focus:border-current focus:outline-none pb-1 transition-colors`}
                  />
                </div>

                <div>
                  <label htmlFor={`page-desc-${currentPage.id}`} className="sr-only">
                    사진 설명
                  </label>
                  <textarea
                    id={`page-desc-${currentPage.id}`}
                    rows={isPortrait ? 3 : 2}
                    value={currentPage.description}
                    onChange={(e) =>
                      onUpdatePage(currentPage.id, { description: e.target.value })
                    }
                    placeholder="이 사진에 담긴 이야기나 촬영 당시의 기억을 적어보세요..."
                    style={{
                      color: palette.textSecondary,
                      fontFamily: fontSpec.bodyFontFamily,
                    }}
                    className={`w-full ${
                      isHandwriting
                        ? 'text-lg sm:text-xl leading-snug'
                        : 'text-sm sm:text-[15px] leading-relaxed'
                    } ${palette.placeholderClass} bg-transparent border border-transparent focus:border-current/30 focus:outline-none rounded-md p-1.5 -mx-1.5 resize-none transition-colors`}
                  />
                </div>
              </div>
            </article>
          )}

          {isClosingSlide && (
            <article
              key="album-closing-sheet"
              style={{
                backgroundColor: palette.pageBg,
                borderColor: palette.border,
              }}
              className={`border shadow-[0_12px_36px_-10px_rgba(0,0,0,0.12)] flex flex-col transition-colors duration-200 ${
                isPortrait
                  ? 'w-full max-w-[560px] min-h-[640px] sm:min-h-[740px] p-6 sm:p-10'
                  : 'w-full max-w-[820px] min-h-[520px] sm:min-h-[580px] p-6 sm:p-10'
              }`}
            >
              <div
                style={{ borderColor: palette.border }}
                className="flex-1 border flex flex-col items-center justify-center text-center px-6 sm:px-14 py-10 transition-colors duration-200"
              >
                <span
                  style={{ color: palette.textMuted }}
                  className="text-xs font-medium tracking-wide mb-8 transition-colors duration-200"
                >
                  마지막 페이지 · 마무리 글
                </span>

                <label htmlFor="closing-message-input" className="sr-only">
                  마무리 문구
                </label>
                <textarea
                  id="closing-message-input"
                  rows={isPortrait ? 6 : 4}
                  value={state.closingMessage}
                  onChange={(e) => onUpdateClosingMessage(e.target.value)}
                  placeholder="앨범을 끝맺는 마무리 문구를 적어보세요..."
                  style={{
                    color: palette.textPrimary,
                    fontFamily: fontSpec.bodyFontFamily,
                  }}
                  className={`w-full ${
                    isHandwriting
                      ? 'text-2xl sm:text-4xl leading-[1.55]'
                      : 'text-xl sm:text-3xl leading-[1.7]'
                  } ${palette.placeholderClass} text-center bg-transparent border border-transparent focus:border-current/30 focus:outline-none rounded-lg p-3 resize-none transition-colors`}
                />

                {(albumTitleDisplay || state.cover.author.trim() || state.cover.date.trim()) && (
                  <>
                    <div
                      style={{ backgroundColor: palette.divider }}
                      className="w-12 h-px my-8 transition-colors duration-200"
                      aria-hidden="true"
                    />
                    <p
                      style={{
                        color: palette.textMuted,
                        fontFamily: fontSpec.bodyFontFamily,
                      }}
                      className={`${
                        isHandwriting ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                      } transition-colors duration-200`}
                    >
                      {[albumTitleDisplay, state.cover.author.trim(), state.cover.date.trim()]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </>
                )}
              </div>
            </article>
          )}

          {/* Desktop Right Next Button */}
          <button
            type="button"
            onClick={() => onSelectIndex(safeSlideIndex + 1)}
            disabled={isLastSlide}
            aria-label="다음 페이지"
            className="hidden md:inline-flex flex-col items-center justify-center w-14 h-20 rounded-xl bg-white border border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50 disabled:opacity-30 disabled:pointer-events-none transition-all shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-medium mt-1">다음</span>
          </button>
        </div>

        {/* Page Turn & Current Page Management Bar */}
        <div
          className={`mx-auto mt-5 flex flex-wrap items-center justify-between gap-3 ${
            isPortrait ? 'max-w-[560px]' : 'max-w-[820px]'
          }`}
        >
          {/* Previous / Page Counter / Next */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectIndex(safeSlideIndex - 1)}
              disabled={isFirstSlide}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>이전</span>
            </button>

            <span className="px-3 text-sm font-medium text-zinc-600 font-tabular whitespace-nowrap">
              {slideLabel}
            </span>

            <button
              type="button"
              onClick={() => onSelectIndex(safeSlideIndex + 1)}
              disabled={isLastSlide}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <span>다음</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Page Actions: Reorder, Delete & PNG Save */}
          <div className="flex items-center gap-1.5">
            {isPhotoSlide && (
              <>
                <button
                  type="button"
                  onClick={() => onMovePage(photoIndex, -1)}
                  disabled={photoIndex === 0}
                  title="이 사진을 앞 페이지로 이동"
                  className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:text-zinc-900 hover:bg-zinc-50 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>앞으로</span>
                </button>
                <button
                  type="button"
                  onClick={() => onMovePage(photoIndex, 1)}
                  disabled={photoIndex === totalPhotos - 1}
                  title="이 사진을 뒤 페이지로 이동"
                  className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:text-zinc-900 hover:bg-zinc-50 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>뒤로</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePage(photoIndex)}
                  title="현재 페이지 삭제"
                  className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] text-xs font-medium text-rose-600 bg-white border border-zinc-200 rounded-lg hover:bg-rose-50 hover:border-rose-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>삭제</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onExportPng(safeSlideIndex)}
              disabled={isExportingPng}
              title="현재 보고 있는 페이지를 PNG 이미지로 저장"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 hover:bg-zinc-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              {isExportingPng ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>PNG 저장</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Filmstrip Page Selector (Cover -> Photos -> Closing) */}
      <section
        aria-label="전체 페이지 목록"
        className="max-w-[1360px] mx-auto px-4 sm:px-6 mt-8"
      >
        <div className="border-t border-zinc-200 pt-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-medium text-zinc-500">
              전체 페이지 미리보기 · 클릭하여 이동
            </h2>
            <span className="text-xs text-zinc-400 hidden sm:inline">
              키보드 좌우 방향키(← / →)로도 페이지를 넘길 수 있습니다
            </span>
          </div>

          <div
            ref={filmstripRef}
            className="filmstrip-scroll flex items-stretch gap-3 overflow-x-auto pb-3"
          >
            {/* Cover Tile */}
            <button
              ref={isCoverSlide ? activeThumbRef : null}
              type="button"
              onClick={() => onSelectIndex(0)}
              className={`shrink-0 w-28 text-left rounded-xl p-2 bg-white border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
                isCoverSlide
                  ? 'border-zinc-900 ring-1 ring-zinc-900 shadow-xs'
                  : 'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <div
                style={{
                  backgroundColor: palette.pageBg,
                  borderColor: palette.border,
                }}
                className="w-full h-16 rounded-md border mb-2 flex flex-col items-center justify-center px-2 text-center transition-colors duration-200"
              >
                <span
                  style={{
                    color: palette.textPrimary,
                    fontFamily: fontSpec.titleFontFamily,
                  }}
                  className="text-[11px] font-bold line-clamp-2 leading-tight"
                >
                  {albumTitleDisplay || '앨범 표지'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span
                  className={
                    isCoverSlide ? 'font-semibold text-zinc-900' : 'text-zinc-500'
                  }
                >
                  표지
                </span>
                <span className="truncate text-zinc-400">첫 쪽</span>
              </div>
            </button>

            {/* Photo Tiles */}
            {state.pages.map((page, index) => {
              const targetSlide = index + 1;
              const isActive = safeSlideIndex === targetSlide;
              return (
                <button
                  key={page.id}
                  ref={isActive ? activeThumbRef : null}
                  type="button"
                  onClick={() => onSelectIndex(targetSlide)}
                  className={`group shrink-0 w-28 text-left rounded-xl p-2 bg-white border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
                    isActive
                      ? 'border-zinc-900 ring-1 ring-zinc-900 shadow-xs'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="w-full h-16 rounded-md overflow-hidden bg-zinc-100 mb-2">
                    <img
                      src={page.imageDataUrl}
                      alt={page.title.trim() || `${index + 1}페이지`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span
                      className={`font-tabular ${
                        isActive ? 'font-semibold text-zinc-900' : 'text-zinc-400'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-zinc-600">
                      {page.title.trim() || '제목 없음'}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Closing Tile */}
            <button
              ref={isClosingSlide ? activeThumbRef : null}
              type="button"
              onClick={() => onSelectIndex(totalSlides - 1)}
              className={`shrink-0 w-28 text-left rounded-xl p-2 bg-white border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
                isClosingSlide
                  ? 'border-zinc-900 ring-1 ring-zinc-900 shadow-xs'
                  : 'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <div
                style={{
                  backgroundColor: palette.pageBg,
                  borderColor: palette.border,
                }}
                className="w-full h-16 rounded-md border mb-2 flex flex-col items-center justify-center px-2 text-center transition-colors duration-200"
              >
                <span
                  style={{
                    color: palette.textSecondary,
                    fontFamily: fontSpec.bodyFontFamily,
                  }}
                  className="text-[11px] line-clamp-2 leading-tight"
                >
                  {state.closingMessage.trim() || '마무리 문구'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span
                  className={
                    isClosingSlide ? 'font-semibold text-zinc-900' : 'text-zinc-500'
                  }
                >
                  마무리
                </span>
                <span className="truncate text-zinc-400">마지막 쪽</span>
              </div>
            </button>

            {/* Add More Photos Tile */}
            <button
              type="button"
              onClick={onTriggerUpload}
              disabled={isProcessing}
              className="shrink-0 w-28 rounded-xl p-2 border border-dashed border-zinc-300 hover:border-zinc-500 hover:bg-white/80 flex flex-col items-center justify-center gap-1.5 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer min-h-[106px]"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span className="text-xs font-medium whitespace-nowrap">사진 추가</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
