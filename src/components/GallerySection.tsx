import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Images, X, ZoomIn } from 'lucide-react';
import { GalleryItem } from '../types/invitation';

interface GallerySectionProps {
  babyNickname: string;
  items: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ babyNickname, items }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const count = items.length;
  const safeIdx = count > 0 ? selectedIdx % count : 0;
  const currentPhoto = count > 0 ? items[safeIdx] : null;

  const goPrev = () => {
    if (count <= 1) return;
    setSelectedIdx((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setSelectedIdx((prev) => (prev + 1) % count);
  };

  // Notify stage keyboard handler when lightbox modal is open and bind Left/Right/Esc
  useEffect(() => {
    if (!lightboxOpen) {
      delete document.body.dataset.galleryLightbox;
      return;
    }
    document.body.dataset.galleryLightbox = 'true';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev + 1) % Math.max(1, count));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev - 1 + Math.max(1, count)) % Math.max(1, count));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      delete document.body.dataset.galleryLightbox;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, count]);

  if (!currentPhoto) return null;

  const renderThumbnails = (variant: 'grid' | 'strip') => (
    <div
      onTouchStart={variant === 'strip' ? (e) => e.stopPropagation() : undefined}
      onTouchEnd={variant === 'strip' ? (e) => e.stopPropagation() : undefined}
      className={
        variant === 'grid'
          ? 'hidden md:grid grid-cols-2 gap-2.5 max-h-[345px] overflow-y-auto pr-1'
          : 'md:hidden flex items-center gap-2 overflow-x-auto py-1 px-2 mx-auto w-fit max-w-full'
      }
    >
      {items.map((item, idx) => {
        const active = idx === safeIdx;
        if (variant === 'strip') {
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`Lihat foto ${idx + 1}: ${item.caption}`}
              className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 transition cursor-pointer ${
                active
                  ? 'ring-2 ring-t-accent ring-offset-2 ring-offset-t-bg scale-105'
                  : 'opacity-65 hover:opacity-100 border border-t-accent/30'
              }`}
            >
              <img src={item.imageUrl} alt={item.caption} className="w-full h-full object-cover" />
            </button>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            aria-label={`Pilih foto ${idx + 1}: ${item.caption}`}
            className={`group relative aspect-[4/3.6] rounded-2xl overflow-hidden text-left transition cursor-pointer border ${
              active
                ? 'border-t-accent ring-2 ring-t-accent/55 shadow-md'
                : 'border-t-accent/25 opacity-78 hover:opacity-100'
            }`}
          >
            <img
              src={item.imageUrl}
              alt={item.caption}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
            <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-1 text-white">
              <p className="text-[10px] font-medium leading-tight line-clamp-2">
                {item.dateLabel || item.caption}
              </p>
              <span className="text-[9px] font-semibold opacity-85 tabular-nums shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <section className="px-6 sm:px-8 w-full max-w-4xl mx-auto flex flex-col justify-center gap-3.5 sm:gap-5">
      {/* Clean Editorial Header */}
      <div className="scroll-reveal text-center space-y-1">
        <p className="inline-flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.3em] font-semibold text-t-primary-dark">
          <Images className="w-3.5 h-3.5 text-t-accent-dark" />
          Momen Berharga
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold foil-text leading-tight">
          Galeri {babyNickname}
        </h2>
      </div>

      {/* Exhibition Grid (Desktop 2-col Mosaic + Mobile Showcase & Strip — fits inside 100dvh) */}
      <div className="scroll-stagger grid grid-cols-1 md:grid-cols-12 gap-3.5 md:gap-6 items-center">
        {/* Featured Portrait Showcase */}
        <div className="md:col-span-7 editorial-sheet rounded-[24px] sm:rounded-[28px] p-3.5 sm:p-5 space-y-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group block w-full rounded-[18px] sm:rounded-[22px] overflow-hidden bg-t-bg-alt aspect-[4/3.3] sm:aspect-[4/3.1] max-h-[235px] sm:max-h-[300px] mx-auto relative cursor-pointer border border-t-accent/30"
            >
              <img
                key={currentPhoto.id}
                src={currentPhoto.imageUrl}
                alt={currentPhoto.caption}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-[10px] font-semibold tabular-nums">
                {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-[10px] font-semibold inline-flex items-center gap-1">
                <ZoomIn className="w-3 h-3" />
                Perbesar
              </span>
            </button>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  className="editorial-btn-ghost absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-t-ink cursor-pointer"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="editorial-btn-ghost absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-t-ink cursor-pointer"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          <div className="text-center space-y-0.5 px-2">
            {currentPhoto.dateLabel && (
              <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-t-accent-dark">
                {currentPhoto.dateLabel}
              </p>
            )}
            <p className="text-xs sm:text-sm font-medium text-t-ink leading-snug line-clamp-2">
              {currentPhoto.caption}
            </p>
          </div>
        </div>

        {/* Desktop Thumbnail Grid */}
        <div className="md:col-span-5">{renderThumbnails('grid')}</div>
      </div>

      {/* Mobile Thumbnail Strip */}
      {count > 1 && renderThumbnails('strip')}

      {/* Fullscreen Lightbox Portal (rendered outside contain:paint page sheet!) */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-md flex flex-col items-center justify-center p-4 gap-3"
            onClick={() => setLightboxOpen(false)}
            onWheel={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              e.stopPropagation();
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
              const startX = touchStartXRef.current;
              touchStartXRef.current = null;
              const endX = e.changedTouches[0]?.clientX;
              if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 40) {
                if (endX < startX) {
                  goNext();
                } else {
                  goPrev();
                }
              }
            }}
          >
            <div
              className="relative max-w-2xl w-full bg-t-bg-alt rounded-3xl overflow-hidden shadow-2xl border border-t-accent/40"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-black/55 text-white text-[11px] font-semibold tabular-nums">
                {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </div>

              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer transition"
                aria-label="Tutup galeri"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative bg-black/25 max-h-[68vh] flex items-center justify-center overflow-hidden">
                <img
                  src={currentPhoto.imageUrl}
                  alt={currentPhoto.caption}
                  className="w-full max-h-[68vh] object-contain"
                />

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer transition"
                      aria-label="Foto sebelumnya"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer transition"
                      aria-label="Foto berikutnya"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-6 py-4 text-center space-y-1 bg-t-bg-alt border-t border-t-accent/20">
                {currentPhoto.dateLabel && (
                  <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-t-accent-dark">
                    {currentPhoto.dateLabel}
                  </p>
                )}
                <p className="text-sm font-medium text-t-ink">{currentPhoto.caption}</p>
              </div>
            </div>

            {count > 1 && (
              <div
                className="flex items-center justify-center gap-2 max-w-xl overflow-x-auto py-1"
                onClick={(e) => e.stopPropagation()}
              >
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-label={`Pilih foto ${idx + 1}`}
                    className={`w-11 h-11 rounded-lg overflow-hidden shrink-0 cursor-pointer transition ${
                      idx === safeIdx
                        ? 'ring-2 ring-t-accent scale-105'
                        : 'opacity-55 hover:opacity-100 border border-white/25'
                    }`}
                  >
                    <img src={item.imageUrl} alt={item.caption} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}
    </section>
  );
};
