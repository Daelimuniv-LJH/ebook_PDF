import React from 'react';
import { Download, Plus, Loader2 } from 'lucide-react';

interface HeaderProps {
  hasPages: boolean;
  isExporting: boolean;
  exportProgress: { current: number; total: number } | null;
  onTriggerUpload: () => void;
  onExportPdf: () => void;
  onRequestReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  hasPages,
  isExporting,
  exportProgress,
  onTriggerUpload,
  onExportPdf,
  onRequestReset,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#f6f6f4]/95 backdrop-blur-sm border-b border-zinc-200/80">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-editorial text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-sm"
        >
          모노그래프
        </a>

        {/* Zone 2: Clean single-line text navigation */}
        <nav
          aria-label="주요 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          {hasPages ? (
            <>
              <button
                type="button"
                onClick={onTriggerUpload}
                className="inline-flex items-center gap-1.5 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-sm"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>사진 추가</span>
              </button>
              <button
                type="button"
                onClick={onRequestReset}
                className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-sm"
              >
                새 앨범 만들기
              </button>
            </>
          ) : (
            <>
              <a
                href="#how-it-works"
                className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                사용 방법
              </a>
              <a
                href="#pdf-spec"
                className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                PDF 규격
              </a>
              <a
                href="#privacy"
                className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 py-1"
              >
                로컬 저장 안내
              </a>
            </>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {hasPages ? (
            <button
              type="button"
              onClick={onExportPdf}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-900"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span className="font-tabular">
                    {exportProgress
                      ? `PDF 생성 (${exportProgress.current}/${exportProgress.total})`
                      : 'PDF 생성 중'}
                  </span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>PDF 저장</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onTriggerUpload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-900"
            >
              <span>사진 올리기</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
