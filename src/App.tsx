import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { UploadHero } from './components/UploadHero';
import { AlbumWorkspace } from './components/AlbumWorkspace';
import { processImageFiles } from './utils/imageProcessor';
import { exportAlbumToPdf, exportSlideToPng } from './utils/pdfExporter';
import { clearAlbumState, loadAlbumState, saveAlbumState } from './utils/storage';
import type {
  AlbumFont,
  AlbumState,
  AlbumTheme,
  CoverInfo,
  PageOrientation,
  PhotoFitMode,
} from './types/album';

const DEFAULT_ALBUM_STATE: AlbumState = {
  albumTitle: '',
  cover: {
    title: '',
    subtitle: '',
    author: '',
    date: '',
  },
  closingMessage: '',
  orientation: 'portrait',
  fitMode: 'contain',
  theme: 'white',
  font: 'serif',
  includeCover: true,
  pages: [],
};

export default function App() {
  const [albumState, setAlbumState] = useState<AlbumState>(DEFAULT_ALBUM_STATE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportProgress, setExportProgress] = useState<{ current: number; total: number } | null>(
    null
  );
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [notice, setNotice] = useState<{ type: 'info' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saved album from IndexedDB on mount with migration safety
  useEffect(() => {
    let active = true;
    loadAlbumState().then((saved) => {
      if (!active) return;
      if (saved && Array.isArray(saved.pages) && saved.pages.length > 0) {
        setAlbumState({
          ...DEFAULT_ALBUM_STATE,
          ...saved,
          cover: {
            title: saved.cover?.title ?? saved.albumTitle ?? '',
            subtitle: saved.cover?.subtitle ?? '',
            author: saved.cover?.author ?? '',
            date: saved.cover?.date ?? '',
          },
          closingMessage: saved.closingMessage ?? '',
          theme: saved.theme ?? 'white',
          font: saved.font ?? 'serif',
          includeCover: true,
        });
      }
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Auto-save album state to IndexedDB (debounced)
  useEffect(() => {
    if (!isHydrated) return;
    const timer = window.setTimeout(() => {
      if (albumState.pages.length > 0) {
        saveAlbumState(albumState);
      } else {
        clearAlbumState();
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [albumState, isHydrated]);

  // Auto-dismiss transient notices
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleTriggerUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleIncomingFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    setNotice(null);
    try {
      const newPages = await processImageFiles(files);
      if (newPages.length === 0) {
        setNotice({
          type: 'error',
          text: '선택한 파일 중 불러올 수 있는 이미지가 없습니다. JPG, PNG, WEBP 파일을 선택해주세요.',
        });
        return;
      }

      setAlbumState((prev) => {
        const previousLength = prev.pages.length;
        const nextPages = [...prev.pages, ...newPages];
        // When starting fresh, show Cover (0); when appending photos, jump to first newly added photo (previousLength + 1)
        setCurrentIndex(previousLength === 0 ? 0 : previousLength + 1);
        return {
          ...prev,
          pages: nextPages,
        };
      });
    } catch {
      setNotice({
        type: 'error',
        text: '사진을 불러오는 중 문제가 발생했습니다. 다시 시도해주세요.',
      });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleIncomingFiles(e.target.files);
  };

  const handleUpdateCover = useCallback((patch: Partial<CoverInfo>) => {
    setAlbumState((prev) => {
      const nextCover = { ...prev.cover, ...patch };
      return {
        ...prev,
        albumTitle: patch.title !== undefined ? patch.title : prev.albumTitle,
        cover: nextCover,
      };
    });
  }, []);

  const handleUpdateClosingMessage = useCallback((closingMessage: string) => {
    setAlbumState((prev) => ({ ...prev, closingMessage }));
  }, []);

  const handleUpdateOrientation = useCallback((orientation: PageOrientation) => {
    setAlbumState((prev) => ({ ...prev, orientation }));
  }, []);

  const handleUpdateFitMode = useCallback((fitMode: PhotoFitMode) => {
    setAlbumState((prev) => ({ ...prev, fitMode }));
  }, []);

  const handleUpdateTheme = useCallback((theme: AlbumTheme) => {
    setAlbumState((prev) => ({ ...prev, theme }));
  }, []);

  const handleUpdateFont = useCallback((font: AlbumFont) => {
    setAlbumState((prev) => ({ ...prev, font }));
  }, []);

  const handleUpdatePage = useCallback(
    (id: string, patch: { title?: string; description?: string }) => {
      setAlbumState((prev) => ({
        ...prev,
        pages: prev.pages.map((page) => (page.id === id ? { ...page, ...patch } : page)),
      }));
    },
    []
  );

  const handleMovePage = useCallback((photoIndex: number, direction: -1 | 1) => {
    const targetPhotoIndex = photoIndex + direction;
    setAlbumState((prev) => {
      if (targetPhotoIndex < 0 || targetPhotoIndex >= prev.pages.length) return prev;
      const updated = [...prev.pages];
      const [moved] = updated.splice(photoIndex, 1);
      updated.splice(targetPhotoIndex, 0, moved);
      return { ...prev, pages: updated };
    });
    // Slide index is photoIndex + 1 because index 0 is cover
    setCurrentIndex(targetPhotoIndex + 1);
  }, []);

  const handleDeletePage = useCallback((photoIndex: number) => {
    setAlbumState((prev) => {
      const updated = prev.pages.filter((_, i) => i !== photoIndex);
      setCurrentIndex((curr) => {
        if (updated.length === 0) return 0;
        if (curr > updated.length) return updated.length;
        return curr;
      });
      return { ...prev, pages: updated };
    });
  }, []);

  const handleConfirmReset = useCallback(() => {
    setAlbumState(DEFAULT_ALBUM_STATE);
    setCurrentIndex(0);
    setShowResetConfirm(false);
    clearAlbumState();
  }, []);

  const handleExportPdf = useCallback(async () => {
    if (albumState.pages.length === 0 || isExporting) return;
    setIsExporting(true);
    setNotice(null);
    setExportProgress({
      current: 0,
      total: albumState.pages.length + 2,
    });

    try {
      await exportAlbumToPdf(albumState, (current, total) => {
        setExportProgress({ current, total });
      });
      setNotice({
        type: 'info',
        text: 'PDF 파일 저장이 완료되었습니다.',
      });
    } catch {
      setNotice({
        type: 'error',
        text: 'PDF 생성 중 오류가 발생했습니다. 다시 시도해주세요.',
      });
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  }, [albumState, isExporting]);

  const handleExportPng = useCallback(
    async (slideIndex: number) => {
      if (albumState.pages.length === 0 || isExportingPng) return;
      setIsExportingPng(true);
      setNotice(null);
      try {
        await exportSlideToPng(albumState, slideIndex);
        setNotice({
          type: 'info',
          text: '현재 페이지 PNG 저장이 완료되었습니다.',
        });
      } catch {
        setNotice({
          type: 'error',
          text: 'PNG 저장 중 오류가 발생했습니다. 다시 시도해주세요.',
        });
      } finally {
        setIsExportingPng(false);
      }
    },
    [albumState, isExportingPng]
  );

  const hasPages = albumState.pages.length > 0;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f6f6f4] text-zinc-900">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
        aria-hidden="true"
      />

      <Header
        hasPages={hasPages}
        isExporting={isExporting}
        exportProgress={exportProgress}
        onTriggerUpload={handleTriggerUpload}
        onExportPdf={handleExportPdf}
        onRequestReset={() => setShowResetConfirm((prev) => !prev)}
      />

      {/* Non-intrusive inline feedback bar */}
      {notice && (
        <div
          role="status"
          className={`border-b px-4 py-2.5 text-center text-xs sm:text-sm font-medium ${
            notice.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-zinc-900 border-zinc-900 text-white'
          }`}
        >
          {notice.text}
        </div>
      )}

      {!isHydrated ? (
        <div className="flex-1 flex items-center justify-center py-24">
          <p className="text-sm text-zinc-500">앨범을 불러오는 중입니다...</p>
        </div>
      ) : hasPages ? (
        <AlbumWorkspace
          state={albumState}
          currentIndex={currentIndex}
          isProcessing={isProcessing}
          isExportingPng={isExportingPng}
          showResetConfirm={showResetConfirm}
          onSelectIndex={setCurrentIndex}
          onUpdateCover={handleUpdateCover}
          onUpdateClosingMessage={handleUpdateClosingMessage}
          onUpdateOrientation={handleUpdateOrientation}
          onUpdateFitMode={handleUpdateFitMode}
          onUpdateTheme={handleUpdateTheme}
          onUpdateFont={handleUpdateFont}
          onExportPng={handleExportPng}
          onUpdatePage={handleUpdatePage}
          onMovePage={handleMovePage}
          onDeletePage={handleDeletePage}
          onTriggerUpload={handleTriggerUpload}
          onDropFiles={(files) => handleIncomingFiles(files)}
          onConfirmReset={handleConfirmReset}
          onCancelReset={() => setShowResetConfirm(false)}
        />
      ) : (
        <UploadHero
          isProcessing={isProcessing}
          onTriggerUpload={handleTriggerUpload}
          onDropFiles={(files) => handleIncomingFiles(files)}
        />
      )}
    </div>
  );
}
