import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Images, X, ZoomIn } from 'lucide-react';
import { GalleryItem } from '../types/invitation';

interface GallerySectionProps {
  babyNickname: string;
  items: GalleryItem[];
  isExiting?: boolean;
  cascadeMode?: boolean;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  babyNickname,
  items,
  isExiting = false,
  cascadeMode = false,
}) => {
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [shownIds, setShownIds] = useState<Record<string, boolean>>({});
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const count = items.length;
  const safeIdx = count > 0 ? selectedIdx % count : 0;
  const currentPhoto = count > 0 ? items[safeIdx] : null;

  // Observe every gallery card individually in paged modes; in cascadeMode CascadeSection drives [data-flow]
  useEffect(() => {
    if (isExiting || cascadeMode) {
      const all: Record<string, boolean> = {};
      for (const item of items) all[item.id] = true;
      setShownIds(all);
      return;
    }

    setShownIds({});
    if (items.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => {
        const all: Record<string, boolean> = {};
        for (const item of items) all[item.id] = true;
        setShownIds(all);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const timers: number[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting);
        if (entering.length === 0) return;

        let batchRank = 0;
        for (const entry of entering) {
          const target = entry.target as HTMLElement;
          const id = target.dataset.photoId;
          if (!id) continue;
          const delayMs = 150 + (batchRank % 6) * 210;
          batchRank += 1;

          const t = window.setTimeout(() => {
            setShownIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          }, delayMs);
          timers.push(t);
          observer.unobserve(target);
        }
      },
      { threshold: 0.14 }
    );

    tileRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [items, isExiting, cascadeMode]);

  const goPrev = () => {
    if (count <= 1) return;
    setSelectedIdx((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setSelectedIdx((prev) => (prev + 1) % count);
  };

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

  const gridClass =
    count === 1
      ? 'grid-cols-1 max-w-sm mx-auto'
      : count === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
        : count === 4
          ? 'grid-cols-2 max-w-2xl mx-auto'
          : 'grid-cols-2 md:grid-cols-3';

  return (
    <section className="px-5 sm:px-8 w-full max-w-4xl mx-auto flex flex-col justify-center gap-4 sm:gap-5">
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

      {/* Unified All-in-One-Page Gallery Grid (Zero Sliders, Individual Scroll/Stagger Transitions) */}
      <div className={`grid ${gridClass} gap-3 sm:gap-4 w-full`}>
        {items.map((item, idx) => {
          const isShown = isExiting || cascadeMode || Boolean(shownIds[item.id]);
          return (
            <button
              key={item.id}
              ref={(el) => {
                tileRefs.current[idx] = el;
              }}
              data-photo-id={item.id}
              type="button"
              data-shown={isShown ? 'true' : 'false'}
              onClick={() => {
                setSelectedIdx(idx);
                setLightboxOpen(true);
              }}
              aria-label={`Perbesar foto ${idx + 1}: ${item.caption}`}
              className={`${
                cascadeMode ? '' : 'gallery-tile '
              }group relative rounded-[20px] sm:rounded-[24px] overflow-hidden text-left editorial-sheet p-1.5 sm:p-2 cursor-pointer border border-t-accent/30 hover:border-t-accent/70 hover:shadow-xl`}
            >
              <div className="relative aspect-[4/4.2] sm:aspect-[4/3.8] rounded-[15px] sm:rounded-[18px] overflow-hidden bg-t-bg-alt">
                <img
                  src={item.imageUrl}
                  alt={item.caption}
                  loading="eager"
                  decoding="async"
                  style={{ transitionDelay: isShown && !isExiting ? '140ms' : '0ms' }}
                  className="gallery-tile-img w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/15 to-transparent" />

                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-[9px] sm:text-[10px] font-semibold tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <span className="absolute top-2 right-2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition">
                  <ZoomIn className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>

                <div className="absolute inset-x-2.5 sm:inset-x-3 bottom-2 sm:bottom-2.5 space-y-0.5 text-white">
                  {item.dateLabel && (
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] font-semibold text-[#F4DDA6] truncate">
                      {item.dateLabel}
                    </p>
                  )}
                  <p className="text-[11px] sm:text-xs font-medium leading-snug line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox Portal */}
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
          </div>,
          document.body
        )}
    </section>
  );
};
