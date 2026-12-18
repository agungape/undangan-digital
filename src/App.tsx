import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AdminPage } from './components/AdminPage';
import { BabyProfileSection } from './components/BabyProfileSection';
import { CoverScreen } from './components/CoverScreen';
import { DigitalGiftSection } from './components/DigitalGiftSection';
import { DoaGallerySection } from './components/DoaGallerySection';
import { EventScheduleSection } from './components/EventScheduleSection';
import { FloatingAudioControl } from './components/FloatingNavAndAudio';
import { GallerySection } from './components/GallerySection';
import { RsvpWishesSection } from './components/RsvpWishesSection';
import { THEME_PRESETS } from './data/themes';
import { InvitationData, PageTransitionStyle, RsvpWish } from './types/invitation';
import { ambientMusic } from './utils/audioPlayer';
import {
  getUrlState,
  loadAamiinCount,
  loadInvitationData,
  loadWishes,
  resetInvitationData,
  resetWishes,
  saveAamiinCount,
  saveInvitationData,
  saveWishes,
} from './utils/storage';

const PETAL_STYLES = [
  { left: '14%', delay: '0s', duration: '17s', size: 8 },
  { left: '42%', delay: '4s', duration: '21s', size: 7 },
  { left: '72%', delay: '2s', duration: '19s', size: 8 },
  { left: '88%', delay: '6s', duration: '22s', size: 7 },
];

const BG_MOOD_CLASSES = [
  'bg-mood-0',
  'bg-mood-1',
  'bg-mood-2',
  'bg-mood-3',
  'bg-mood-4',
  'bg-mood-5',
];

type PageId = 'profil' | 'acara' | 'doa' | 'galeri' | 'rsvp' | 'kado';

interface PageDef {
  id: PageId;
  label: string;
}

const PAGE_MOOD_MAP: Record<PageId, number> = {
  profil: 0,
  acara: 1,
  doa: 2,
  galeri: 3,
  rsvp: 4,
  kado: 5,
};

function getStageAnimClass(
  style: PageTransitionStyle,
  role: 'in' | 'out',
  dir: 'next' | 'prev'
): string {
  switch (style) {
    case 'editorial-slide':
      return `stage-slide-${role}-${dir}`;
    case 'luxury-fade':
      return `stage-fade-${role}`;
    case 'vertical-curtain':
      return `stage-curtain-${role}-${dir}`;
    case 'book-turn':
    case 'depth-blur':
    default:
      return `stage-depth-${role}-${dir}`;
  }
}

function isInsideScrollableChild(
  target: EventTarget | null,
  boundaryEl: HTMLElement | null,
  direction: 'up' | 'down'
): boolean {
  let node = target as HTMLElement | null;
  while (node && node !== boundaryEl) {
    if (node.tagName === 'TEXTAREA' || node.tagName === 'IFRAME') {
      return true;
    }
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      if (direction === 'down' && node.scrollTop + node.clientHeight < node.scrollHeight - 4) {
        return true;
      }
      if (direction === 'up' && node.scrollTop > 4) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

export const App: React.FC = () => {
  const initialUrl = getUrlState();
  const [data, setData] = useState<InvitationData>(() => loadInvitationData());
  const [wishes, setWishes] = useState<RsvpWish[]>(() => loadWishes());
  const [aamiinCount, setAamiinCount] = useState<number>(() => loadAamiinCount());

  const [isAdminPage, setIsAdminPage] = useState<boolean>(initialUrl.isAdmin);
  const [guestName, setGuestName] = useState<string>(initialUrl.guestName);
  const [sessionLabel, setSessionLabel] = useState<string>(initialUrl.sessionLabel);

  const [isOpened, setIsOpened] = useState<boolean>(false);
  const [isDoorsOpening, setIsDoorsOpening] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [transitionDir, setTransitionDir] = useState<'next' | 'prev'>('next');
  const [transitionSeq, setTransitionSeq] = useState<number>(0);
  const [pointerGlow, setPointerGlow] = useState<{ x: number; y: number }>({ x: 50, y: 35 });


  const isTransitioningRef = useRef<boolean>(false);
  const transitionTimerRef = useRef<number | null>(null);
  const activeLayerRef = useRef<HTMLDivElement | null>(null);
  const wheelAccumRef = useRef<number>(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    target: EventTarget | null;
    blocked: boolean;
  } | null>(null);

  const activeTheme = THEME_PRESETS[data.appearance.themeId] ?? THEME_PRESETS.rose;
  const isPeel = data.appearance.transitionStyle === 'book-turn';

  const activePages = useMemo<PageDef[]>(() => {
    const pages: PageDef[] = [
      { id: 'profil', label: 'Profil' },
      { id: 'acara', label: 'Waktu & Lokasi' },
    ];
    if (data.features.showDoa) {
      pages.push({ id: 'doa', label: 'Doa Keberkahan' });
    }
    if (data.features.showGallery && data.gallery.length > 0) {
      pages.push({ id: 'galeri', label: 'Galeri Momen' });
    }
    if (data.features.showRsvp) {
      pages.push({ id: 'rsvp', label: 'RSVP & Ucapan' });
    }
    pages.push({
      id: 'kado',
      label: data.gift.enabled ? 'Tanda Kasih' : 'Penutup',
    });
    return pages;
  }, [data.features, data.gallery.length, data.gift.enabled]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, activePages.length - 1));

  const getCurrentScrollContainer = useCallback(
    (): HTMLDivElement | null => activeLayerRef.current,
    []
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.appearance.themeId);
  }, [data.appearance.themeId]);

  useEffect(() => {
    const onPopState = () => {
      const next = getUrlState();
      setIsAdminPage(next.isAdmin);
      setGuestName(next.guestName);
      setSessionLabel(next.sessionLabel);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = isAdminPage
      ? `Admin Undangan — ${data.baby.fullName}`
      : `Undangan Aqiqah — ${data.baby.fullName}`;
  }, [data.baby.fullName, isAdminPage]);

  useEffect(() => {
    ambientMusic.configure({
      sourceType: data.music.sourceType,
      presetId: data.music.presetId,
      customUrl: data.music.customAudioUrl || '',
    });
  }, [data.music.sourceType, data.music.presetId, data.music.customAudioUrl]);

  useEffect(() => {
    if (isAdminPage && ambientMusic.isPlaying) {
      ambientMusic.pause();
      setIsMusicPlaying(false);
    }
  }, [isAdminPage]);

  useEffect(() => {
    if (isAdminPage) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAdminPage]);

  const switchPage = useCallback(
    (targetIdx: number) => {
      if (
        isTransitioningRef.current ||
        targetIdx < 0 ||
        targetIdx >= activePages.length ||
        targetIdx === safeActiveIndex
      ) {
        return;
      }

      isTransitioningRef.current = true;
      setTransitionDir(targetIdx > safeActiveIndex ? 'next' : 'prev');
      setExitingIndex(safeActiveIndex);
      setTransitionSeq((n) => n + 1);
      setActiveIndex(targetIdx);

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      const lockMs = isPeel ? 1110 : 840;
      transitionTimerRef.current = window.setTimeout(() => {
        setExitingIndex(null);
        isTransitioningRef.current = false;
      }, lockMs);
    },
    [activePages.length, isPeel, safeActiveIndex]
  );

  // Keyboard navigation (disabled while gallery lightbox modal is open)
  useEffect(() => {
    if (isAdminPage || !isOpened) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.body.dataset.galleryLightbox === 'true') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        switchPage(safeActiveIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        switchPage(safeActiveIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAdminPage, isOpened, safeActiveIndex, switchPage]);

  // Reset internal scroll on page switch
  useEffect(() => {
    const container = getCurrentScrollContainer();
    if (container) {
      container.scrollTop = 0;
    }
  }, [getCurrentScrollContainer, safeActiveIndex]);

  // Smooth mouse/trackpad wheel switching
  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (!isOpened || isTransitioningRef.current) return;
    const layer = getCurrentScrollContainer();
    if (!layer) return;

    const dir: 'up' | 'down' = e.deltaY > 0 ? 'down' : 'up';
    if (isInsideScrollableChild(e.target, layer, dir)) {
      return;
    }

    const atTop = layer.scrollTop <= 4;
    const atBottom = layer.scrollTop + layer.clientHeight >= layer.scrollHeight - 4;
    if ((dir === 'down' && !atBottom) || (dir === 'up' && !atTop)) {
      return;
    }

    wheelAccumRef.current += e.deltaY;
    if (wheelResetTimerRef.current !== null) {
      window.clearTimeout(wheelResetTimerRef.current);
    }
    wheelResetTimerRef.current = window.setTimeout(() => {
      wheelAccumRef.current = 0;
    }, 150);

    if (wheelAccumRef.current > 18) {
      wheelAccumRef.current = 0;
      switchPage(safeActiveIndex + 1);
    } else if (wheelAccumRef.current < -18) {
      wheelAccumRef.current = 0;
      switchPage(safeActiveIndex - 1);
    }
  };

  // Tactile touch start / live drag / swipe switching
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    const blocked =
      tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'IFRAME' || tag === 'SELECT';
    touchStartRef.current = { x: t.clientX, y: t.clientY, target: e.target, blocked };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (!start || start.blocked || !isOpened || isTransitioningRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;

    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

    // Horizontal swipe
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) {
        switchPage(safeActiveIndex + 1);
      } else {
        switchPage(safeActiveIndex - 1);
      }
      return;
    }

    // Vertical swipe
    if (Math.abs(dy) > 34) {
      const layer = getCurrentScrollContainer();
      const dir: 'up' | 'down' = dy < 0 ? 'down' : 'up';
      if (layer) {
        const atTop = layer.scrollTop <= 6;
        const atBottom = layer.scrollTop + layer.clientHeight >= layer.scrollHeight - 6;
        if ((dir === 'down' && !atBottom) || (dir === 'up' && !atTop)) {
          return;
        }
      }
      if (isInsideScrollableChild(start.target, layer, dir)) {
        return;
      }
      if (dy < 0) {
        switchPage(safeActiveIndex + 1);
      } else {
        switchPage(safeActiveIndex - 1);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const x = Math.round((e.clientX / window.innerWidth) * 100);
    const y = Math.round((e.clientY / window.innerHeight) * 100);
    setPointerGlow({ x, y });
  };

  const handleStartUnlock = async () => {
    setIsDoorsOpening(true);
    if (data.music.enabled) {
      const started = await ambientMusic.play();
      setIsMusicPlaying(started);
    }
  };

  const handleOpenInvitation = () => {
    setExitingIndex(null);
    setTransitionSeq(0);
    setActiveIndex(0);
    setTransitionDir('next');
    setIsDoorsOpening(false);
    setIsOpened(true);

    try {
      confetti({
        particleCount: 38,
        spread: 65,
        origin: { y: 0.6 },
        colors: activeTheme.confettiColors,
      });
    } catch {
      // Ignore confetti issues
    }
  };

  const handleToggleMusic = async () => {
    const playing = await ambientMusic.toggle();
    setIsMusicPlaying(playing);
  };

  const handleChangeData = (next: InvitationData) => {
    setData(next);
    saveInvitationData(next);
  };

  const handleResetData = () => {
    const restored = resetInvitationData();
    setData(restored);
  };

  const handleAddWish = (wish: RsvpWish) => {
    const next = [wish, ...wishes];
    setWishes(next);
    saveWishes(next);
  };

  const handleDeleteWish = (id: string) => {
    const next = wishes.filter((w) => w.id !== id);
    setWishes(next);
    saveWishes(next);
  };

  const handleResetWishes = () => {
    const restored = resetWishes();
    setWishes(restored);
  };

  const handleTapAamiin = () => {
    const next = aamiinCount + 1;
    setAamiinCount(next);
    saveAamiinCount(next);
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminPage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToInvitation = (previewGuest?: string) => {
    const url = new URL(window.location.origin + '/');
    if (previewGuest) {
      url.searchParams.set('to', previewGuest);
      setGuestName(previewGuest);
    } else if (guestName) {
      url.searchParams.set('to', guestName);
    }
    window.history.pushState({}, '', url.pathname + url.search);
    setIsAdminPage(false);
    setIsDoorsOpening(false);
    setIsOpened(false);
    setExitingIndex(null);
    setActiveIndex(0);
    window.scrollTo({ top: 0 });
  };

  if (isAdminPage) {
    return (
      <AdminPage
        data={data}
        wishes={wishes}
        onChangeData={handleChangeData}
        onResetData={handleResetData}
        onDeleteWish={handleDeleteWish}
        onResetWishes={handleResetWishes}
        onNavigateToInvitation={navigateToInvitation}
      />
    );
  }

  const renderPageContent = (page: PageDef) => {
    switch (page.id) {
      case 'profil':
        return <BabyProfileSection data={data} guestName={guestName} />;
      case 'acara':
        return <EventScheduleSection data={data} />;
      case 'doa':
        return (
          <DoaGallerySection
            data={data}
            aamiinCount={aamiinCount}
            onTapAamiin={handleTapAamiin}
          />
        );
      case 'galeri':
        return <GallerySection babyNickname={data.baby.nickname} items={data.gallery} />;
      case 'rsvp':
        return (
          <RsvpWishesSection
            babyNickname={data.baby.nickname}
            initialGuestName={guestName}
            confettiColors={activeTheme.confettiColors}
            wishes={wishes}
            onSubmitWish={handleAddWish}
          />
        );
      case 'kado':
        return <DigitalGiftSection data={data} onNavigateToAdmin={navigateToAdmin} />;
    }
  };

  const progressRatio =
    activePages.length > 1 ? (safeActiveIndex + 1) / activePages.length : 1;
  const exitingPage =
    exitingIndex !== null && exitingIndex < activePages.length
      ? activePages[exitingIndex]
      : null;
  const currentPage = activePages[safeActiveIndex] ?? activePages[0];
  const activeMoodIdx = PAGE_MOOD_MAP[currentPage.id] ?? 0;
  const showStage = isOpened || isDoorsOpening;

  // Page Peel (video reference): current page stays 100% opaque & intact on one side
  // while a 3D paper roll glides smoothly across on GPU transform to uncover the next page.
  const peelActive = isPeel && !!exitingPage;
  const peelTopRole: 'in' | 'out' | null = peelActive
    ? transitionDir === 'next'
      ? 'out'
      : 'in'
    : null;

  const renderStageLayer = (page: PageDef, role: 'in' | 'out') => {
    const isPeelTop = peelTopRole === role;
    const isPeelUnder = peelActive && !isPeelTop;
    const moodIdx = PAGE_MOOD_MAP[page.id] ?? 0;
    // Once the user navigates between pages (transitionSeq > 0), keep inner elements steady
    // both during AND after the peel completes so clearing exitingPage never replays animations!
    const suppressInnerAnim = transitionSeq > 0 || role === 'out';
    const hasOwnOpaqueGround = Boolean(exitingPage);
    const classicAnim =
      !isPeel && exitingPage
        ? getStageAnimClass(data.appearance.transitionStyle, role, transitionDir)
        : '';

    const peelTopClass = isPeelTop
      ? transitionDir === 'next'
        ? 'peel-top-next'
        : 'peel-top-prev'
      : '';

    const disableTouchScroller = role === 'out' || peelActive;

    return (
      <div
        key={role === 'in' ? `in-${page.id}-${safeActiveIndex}` : `out-${page.id}-${exitingIndex}`}
        className={`peel-sheet-layer absolute inset-0 overflow-hidden ${
          hasOwnOpaqueGround ? 'bg-t-bg' : ''
        } ${role === 'out' ? 'pointer-events-none' : ''} ${peelTopClass} ${
          suppressInnerAnim ? 'layer-static' : ''
        } ${classicAnim}`}
        style={peelActive ? { zIndex: isPeelTop ? 20 : 10 } : undefined}
      >
        {/* Dedicated Opaque Mood Gradient + Separate Grain Layer during transitions (never collide!) */}
        {hasOwnOpaqueGround && (
          <>
            <div
              className={`absolute inset-0 pointer-events-none ${BG_MOOD_CLASSES[moodIdx]}`}
              aria-hidden="true"
            />
            <div className="absolute inset-0 silk-grain pointer-events-none" aria-hidden="true" />
          </>
        )}

        {data.features.enableOrnaments && (
          <>
            <span className="page-frame-outer" aria-hidden="true" />
            <span className="page-frame-inner" aria-hidden="true" />
            <span className="page-diamond page-diamond-top" aria-hidden="true" />
            <span className="page-diamond page-diamond-bottom" aria-hidden="true" />
          </>
        )}

        <div
          ref={role === 'in' ? activeLayerRef : undefined}
          className={`absolute inset-0 z-[4] overflow-x-hidden flex flex-col ${
            disableTouchScroller ? 'overflow-hidden' : 'overflow-y-auto'
          }`}
        >
          <div className="my-auto pt-13 pb-4 sm:pt-15 sm:pb-7 w-full">{renderPageContent(page)}</div>
        </div>

        {/* Pure GPU Opacity Shade on Under-Sheet (replaces filter:brightness so mobile never breaks stacking) */}
        {isPeelUnder && (
          <span
            className={
              transitionDir === 'next' ? 'peel-under-shade-next' : 'peel-under-shade-prev'
            }
            aria-hidden="true"
          />
        )}
      </div>
    );
  };

  return (
    <div
      data-theme={data.appearance.themeId}
      onPointerMove={handlePointerMove}
      className="h-[100dvh] w-full text-t-ink relative overflow-hidden select-none sm:select-auto"
    >
      {/* 5 Crossfading Quiet-Luxury Silk Backgrounds + Fine Paper Grain */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {BG_MOOD_CLASSES.map((moodClass, idx) => (
          <div
            key={moodClass}
            className={`absolute inset-0 transition-opacity duration-[1150ms] ease-in-out ${moodClass} ${
              idx === activeMoodIdx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 silk-grain" />

        {/* Subtle Desktop Warm Champagne Candlelight Sheen */}
        <div
          className="hidden md:block absolute inset-0 transition-opacity duration-500 opacity-75"
          style={{
            background: `radial-gradient(620px circle at ${pointerGlow.x}% ${pointerGlow.y}%, rgba(214, 177, 115, 0.14), transparent 68%)`,
          }}
        />

        {/* Diffuse Parallax Daylight Washes (No Sharp Circles!) */}
        <div
          className="animate-orb-a absolute -top-36 -left-32 w-[36rem] h-[36rem] rounded-full blur-[110px] opacity-50 transition-transform duration-[1100ms] ease-out"
          style={{
            backgroundColor: 'var(--t-glow-a)',
            transform: `translate3d(${safeActiveIndex * 24}px, ${safeActiveIndex * 18}px, 0)`,
          }}
        />
        <div
          className="animate-orb-b absolute -bottom-36 -right-32 w-[38rem] h-[38rem] rounded-full blur-[110px] opacity-48 transition-transform duration-[1100ms] ease-out"
          style={{
            backgroundColor: 'var(--t-glow-b)',
            transform: `translate3d(${safeActiveIndex * -26}px, ${safeActiveIndex * -16}px, 0)`,
          }}
        />
      </div>

      {/* Ultra-Thin Editorial Top Progress Hairline */}
      {isOpened && (
        <div className="fixed top-0 left-0 right-0 h-[2px] z-40 pointer-events-none bg-t-accent/15">
          <div
            className="h-full bg-t-primary-dark origin-left transition-transform duration-700 ease-out"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      )}


      {/* Optional Ambient Petals (only when enabled in Admin) */}
      {isOpened && data.features.enablePetals && (
        <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
          {PETAL_STYLES.map((petal, idx) => (
            <span
              key={idx}
              className="animate-petal absolute -top-6 rounded-full blur-[0.5px]"
              style={{
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 0.7}px`,
                animationDelay: petal.delay,
                animationDuration: petal.duration,
                background: 'linear-gradient(135deg, var(--t-petal-a), var(--t-petal-b))',
              }}
            />
          ))}
        </div>
      )}

      {/* Interactive Double-Door Wax Seal Cover Screen */}
      <CoverScreen
        data={data}
        guestName={guestName}
        sessionLabel={sessionLabel}
        isOpen={isOpened}
        onStartUnlock={handleStartUnlock}
        onOpen={handleOpenInvitation}
      />

      {/* Bare Editorial Top-Left Chapter Counter tucked cleanly above mobile content */}
      {isOpened && (
        <div className="fixed top-4 left-5 sm:top-6 sm:left-9 z-40 pointer-events-none">
          <p className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold text-t-ink-muted">
            <span className="text-t-accent-dark tabular-nums">
              {String(safeActiveIndex + 1).padStart(2, '0')} / {String(activePages.length).padStart(2, '0')}
            </span>
            <span className="w-3.5 sm:w-4 h-px bg-t-accent/55" aria-hidden="true" />
            <span className="hidden sm:inline text-t-ink-soft">{currentPage.label}</span>
          </p>
        </div>
      )}

      <FloatingAudioControl
        visible={isOpened}
        musicEnabled={data.music.enabled}
        musicTitle={data.music.title}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={handleToggleMusic}
      />

      {/* Stage: Smooth 60fps 2D-Isolated GPU Page Peel (default) OR other selectable transitions */}
      {showStage && (
        <main
          className={`relative z-10 h-[100dvh] w-full overflow-hidden overscroll-none ${
            !isPeel ? 'stage-perspective' : ''
          } ${peelActive ? 'peel-busy' : ''} ${
            isDoorsOpening && !isOpened ? 'stage-cover-bloom pointer-events-none' : ''
          }`}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          {/* Render strictly in visual bottom-to-top DOM order so mobile GPUs never invert stacking */}
          {peelActive && transitionDir === 'next' ? (
            <>
              {renderStageLayer(currentPage, 'in')}
              {exitingPage && exitingIndex !== null && renderStageLayer(exitingPage, 'out')}
            </>
          ) : (
            <>
              {exitingPage && exitingIndex !== null && renderStageLayer(exitingPage, 'out')}
              {renderStageLayer(currentPage, 'in')}
            </>
          )}

          {/* Pure GPU-Translated 3D Curled Paper Cylinder & Shadows (zero reflow, zero lag) */}
          {peelActive && (
            <div
              key={`roll-${transitionSeq}`}
              className={`peel-roll-mover ${
                transitionDir === 'next' ? 'peel-roll-next' : 'peel-roll-prev'
              }`}
              aria-hidden="true"
            >
              <div className="peel-shadow-left" />
              <div className="peel-shadow-right" />
              <div className="peel-cylinder" />
            </div>
          )}
        </main>
      )}
    </div>
  );
};

export default App;