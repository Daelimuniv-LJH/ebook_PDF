import React, { useState } from 'react';
import { Upload, Images, Loader2 } from 'lucide-react';

interface UploadHeroProps {
  isProcessing: boolean;
  onTriggerUpload: () => void;
  onDropFiles: (files: FileList) => void;
}

export const UploadHero: React.FC<UploadHeroProps> = ({
  isProcessing,
  onTriggerUpload,
  onDropFiles,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropFiles(e.dataTransfer.files);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-20">
      {/* Split-Screen Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left Column: Typographic Hierarchy */}
        <div className="lg:col-span-6 flex flex-col justify-between py-2">
          <div>
            <p className="text-sm font-medium text-zinc-500 mb-4">
              한 페이지에 한 장씩 담는 사진집
            </p>
            <h1
              className="font-editorial font-bold text-zinc-900 tracking-tight leading-[1.15] mb-6"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.4rem)',
                textWrap: 'balance',
              }}
            >
              당신의 사진들을 한 권의 앨범으로
            </h1>
            <p className="text-[15px] sm:text-base leading-[1.7] text-zinc-600 max-w-xl mb-8">
              여행의 순간, 가족의 기록, 작업 포트폴리오 사진 여러 장을 한 번에 올려보세요.
              각 사진마다 한 페이지씩 배치되어 제목과 설명을 자유롭게 적고,
              이전·다음 버튼으로 넘겨본 뒤 인쇄용 A4 PDF로 저장할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onTriggerUpload}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-900"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>사진 불러오는 중</span>
                </>
              ) : (
                <>
                  <Images className="w-4 h-4" aria-hidden="true" />
                  <span>사진 여러 장 선택하기</span>
                </>
              )}
            </button>
            <span className="text-xs text-zinc-500">
              JPG · PNG · WEBP 등 다중 업로드 지원
            </span>
          </div>
        </div>

        {/* Right Column: Interactive Drag & Drop Canvas */}
        <div className="lg:col-span-6 flex">
          <div
            role="button"
            tabIndex={0}
            aria-label="사진 파일 끌어다 놓기 또는 클릭하여 업로드"
            onClick={() => !isProcessing && onTriggerUpload()}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !isProcessing) {
                e.preventDefault();
                onTriggerUpload();
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full min-h-[340px] lg:min-h-[380px] bg-white rounded-2xl border transition-all duration-150 p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
              isDragging
                ? 'border-zinc-900 bg-zinc-50 shadow-sm'
                : 'border-zinc-200 hover:border-zinc-300 shadow-[0_4px_24px_rgba(0,0,0,0.04)]'
            }`}
          >
            <div
              className={`w-full h-full rounded-xl border border-dashed transition-colors flex flex-col items-center justify-center p-6 sm:p-10 ${
                isDragging ? 'border-zinc-900 bg-zinc-100/50' : 'border-zinc-300'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center mb-5">
                {isProcessing ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="w-5 h-5" aria-hidden="true" />
                )}
              </div>

              <h2 className="text-base sm:text-lg font-semibold text-zinc-900 mb-2">
                {isProcessing
                  ? '사진을 앨범 페이지로 정리하고 있습니다'
                  : isDragging
                    ? '여기에 사진을 놓아주세요'
                    : '사진을 이곳으로 끌어다 놓으세요'}
              </h2>
              <p className="text-sm text-zinc-500 max-w-xs leading-relaxed mb-6">
                여러 장의 사진을 동시에 선택하거나 폴더에서 끌어오면 순서대로 페이지가 생성됩니다.
              </p>

              <span className="inline-flex items-center px-4 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg">
                파일 찾아보기
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 3-Column Workflow Guide below the split */}
      <section
        id="how-it-works"
        className="mt-16 lg:mt-24 pt-12 border-t border-zinc-200 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12"
      >
        <div>
          <h3 className="text-base font-semibold text-zinc-900 mb-2">
            01. 여러 장 한 번에 업로드
          </h3>
          <p className="text-sm leading-relaxed text-zinc-600">
            원하는 사진을 한꺼번에 선택하면 고해상도를 유지한 채 한 쪽에 한 장씩 자동으로 배치됩니다.
          </p>
        </div>

        <div id="pdf-spec">
          <h3 className="text-base font-semibold text-zinc-900 mb-2">
            02. 사진마다 제목과 설명 작성
          </h3>
          <p className="text-sm leading-relaxed text-zinc-600">
            페이지 하단에서 바로 사진의 제목과 설명을 적고, 이전·다음 버튼으로 넘기며 흐름을 다듬을 수 있습니다.
          </p>
        </div>

        <div id="privacy">
          <h3 className="text-base font-semibold text-zinc-900 mb-2">
            03. A4 규격 PDF 바로 저장
          </h3>
          <p className="text-sm leading-relaxed text-zinc-600">
            세로형·가로형 A4 판형과 표지 포함 여부를 고른 뒤, 한 번의 클릭으로 깔끔한 PDF 파일로 저장하세요.
          </p>
        </div>
      </section>
    </main>
  );
};
