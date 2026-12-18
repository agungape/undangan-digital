import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AdminPage } from './components/AdminPage';
import { BabyProfileSection } from './components/BabyProfileSection';
import { CascadeSection } from './components/CascadeSection';
import { CoverScreen } from './components/CoverScreen';
import { DigitalGiftSection } from './components/DigitalGiftSection';
import { DoaGallerySection } from './components/DoaGallerySection';
import { EventScheduleSection } from './components/EventScheduleSection';
import { FloatingAudioControl } from './components/FloatingNavAndAudio';
import { GallerySection } from './components/GallerySection';
import { PreviewThemeBar } from './components/PreviewThemeBar';
import { RsvpWishesSection, WishSubmitResult } from './components/RsvpWishesSection';
import { ThemeCatalogPage } from './components/ThemeCatalogPage';
import { THEME_PRESETS, ThemeId } from './data/themes';
import { InvitationData, PageTransitionStyle, RsvpWish } from './types/invitation';
import { ambientMusic } from './utils/audioPlayer';
import {
  deleteServerWish,
  fetchServerState,
  incrementServerAamiin,
  resetServerWishes,
  SaveSyncStatus,
  saveServerSettings,
  ServerConnectionStatus,
  submitServerWish,
  verifyServerPin,
} from './utils/serverSync';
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

  const [serverStatus, setServerStatus] = useState<ServerConnectionStatus>('checking');
  const [saveSyncStatus, setSaveSyncStatus] = useState<SaveSyncStatus>('idle');
  const [hasServerPin, setHasServerPin] = useState<boolean>(false);

  const activeAdminPinRef = useRef<string>('');
  const latestDataRef = useRef<InvitationData>(data);
  const saveDebounceTimerRef = useRef<number | null>(null);
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  const [isAdminPage, setIsAdminPage] = useState<boolean>(initialUrl.isAdmin);
  const [isCatalogPage, setIsCatalogPage] = useState<boolean>(initialUrl.isCatalog);
  const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(initialUrl.previewThemeId);
  const [previewTransitionStyle, setPreviewTransitionStyle] = useState<PageTransitionStyle | null>(
    initialUrl.previewTransitionStyle
  );
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(initialUrl.isPreviewMode);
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


  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState<boolean>(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState<boolean>(false);

  const isTransitioningRef = useRef<boolean>(false);
  const transitionTimerRef = useRef<number | null>(null);
  const activeLayerRef = useRef<HTMLDivElement | null>(null);
  const cascadeScrollRef = useRef<HTMLDivElement | null>(null);
  const cascadeSectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lastInteractionAtRef = useRef<number>(0);
  const isTouchActiveRef = useRef<boolean>(false);
  const autoVirtualTopRef = useRef<number>(0);
  const isAutoScrollingRef = useRef<boolean>(false);
  const resumeAutoImmediatelyRef = useRef<boolean>(false);
  const safeActiveIndexRef = useRef<number>(0);
  const totalPagesRef = useRef<number>(0);
  const switchPageRef = useRef<(idx: number) => void>(() => {});
  const wheelAccumRef = useRef<number>(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    target: EventTarget | null;
    blocked: boolean;
  } | null>(null);

  const defaultIllustrationUrls = useMemo(
    () => new Set(Object.values(THEME_PRESETS).map((t) => t.defaultIllustration)),
    []
  );

  const displayData = useMemo<InvitationData>(() => {
    const effectiveTransition = previewTransitionStyle ?? data.appearance.transitionStyle;
    if (!isPreviewMode) {
      return effectiveTransition === data.appearance.transitionStyle
        ? data
        : {
            ...data,
            appearance: {
              ...data.appearance,
              transitionStyle: effectiveTransition,
            },
          };
    }
    const targetThemeId = previewThemeId ?? data.appearance.themeId;
    const targetTheme = THEME_PRESETS[targetThemeId] ?? THEME_PRESETS.ivory;
    const isBuiltInIllustration =
      defaultIllustrationUrls.has(data.baby.photoUrl) ||
      data.baby.photoUrl.startsWith('/images/baby-');

    return {
      ...data,
      appearance: {
        ...data.appearance,
        themeId: targetThemeId,
        transitionStyle: effectiveTransition,
        showFooterAdminLink: false,
      },
      baby: {
        ...data.baby,
        photoUrl: isBuiltInIllustration ? targetTheme.defaultIllustration : data.baby.photoUrl,
      },
    };
  }, [data, defaultIllustrationUrls, isPreviewMode, previewThemeId, previewTransitionStyle]);

  const activeTheme = THEME_PRESETS[displayData.appearance.themeId] ?? THEME_PRESETS.ivory;
  const isScrollCascade = displayData.appearance.transitionStyle === 'scroll-cascade';
  const isPeel = displayData.appearance.transitionStyle === 'book-turn';

  const activePages = useMemo<PageDef[]>(() => {
    const pages: PageDef[] = [
      { id: 'profil', label: 'Profil' },
      { id: 'acara', label: 'Waktu & Lokasi' },
    ];
    if (displayData.features.showDoa) {
      pages.push({ id: 'doa', label: 'Doa Keberkahan' });
    }
    if (displayData.features.showGallery && displayData.gallery.length > 0) {
      pages.push({ id: 'galeri', label: 'Galeri Momen' });
    }
    if (displayData.features.showRsvp) {
      pages.push({ id: 'rsvp', label: 'RSVP & Ucapan' });
    }
    pages.push({
      id: 'kado',
      label: displayData.gift.enabled ? 'Tanda Kasih' : 'Penutup',
    });
    return pages;
  }, [displayData.features, displayData.gallery.length, displayData.gift.enabled]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, activePages.length - 1));
  safeActiveIndexRef.current = safeActiveIndex;
  totalPagesRef.current = activePages.length;

  const getCurrentScrollContainer = useCallback(
    (): HTMLDivElement | null => activeLayerRef.current,
    []
  );

  useEffect(() => {
    latestDataRef.current = data;
  }, [data]);

  useEffect(() => {
    let cancelled = false;

    const hydrateFromServer = async () => {
      const res = await fetchServerState();
      if (cancelled) return;

      setServerStatus(res.status);
      setHasServerPin(res.hasAdminPin);

      if (res.status === 'connected') {
        if (res.hasServerData && res.data) {
          latestDataRef.current = res.data;
          setData(res.data);
          saveInvitationData(res.data);
        }

        if (res.hasServerData || res.wishes.length > 0) {
          setWishes(res.wishes);
          saveWishes(res.wishes);
        }

        if (res.aamiinInitialized && res.aamiinCount !== null) {
          setAamiinCount(res.aamiinCount);
          saveAamiinCount(res.aamiinCount);
        }

        setSaveSyncStatus(res.hasServerData ? 'saved' : 'idle');
      } else {
        setSaveSyncStatus('local');
      }
    };

    void hydrateFromServer();

    return () => {
      cancelled = true;
      if (saveDebounceTimerRef.current) {
        window.clearTimeout(saveDebounceTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const themeId = displayData.appearance.themeId;
    const isLightSurface = isAdminPage || isCatalogPage || themeId === 'ivory';
    const scheme = isLightSurface ? 'only light' : 'only dark';
    const pageKind = isAdminPage ? 'admin' : isCatalogPage ? 'catalog' : 'invitation';
    const themeBgColor = isAdminPage
      ? '#F8FAFC'
      : isCatalogPage
        ? '#FAF7F2'
        : THEME_PRESETS[themeId]?.swatches.bg || '#1C1116';

    root.setAttribute('data-theme', themeId);
    root.setAttribute('data-surface', isLightSurface ? 'light' : 'dark');
    root.setAttribute('data-page', pageKind);
    root.style.colorScheme = scheme;

    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute('content', scheme);
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', themeBgColor);
    }
  }, [displayData.appearance.themeId, isAdminPage, isCatalogPage]);

  // Preload & pre-decode portrait and gallery photos in background so entering Gallery is instant with zero lag
  useEffect(() => {
    if (isAdminPage || isCatalogPage) return;
    const urls = [
      displayData.baby.photoUrl,
      ...displayData.gallery.slice(0, 12).map((item) => item.imageUrl),
    ].filter(Boolean);

    const timer = window.setTimeout(() => {
      for (const url of urls) {
        if (preloadedUrlsRef.current.has(url)) continue;
        preloadedUrlsRef.current.add(url);
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        if (typeof img.decode === 'function') {
          void img.decode().catch(() => {});
        }
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [displayData.baby.photoUrl, displayData.gallery, isAdminPage, isCatalogPage]);

  useEffect(() => {
    const onPopState = () => {
      const next = getUrlState();
      setIsAdminPage(next.isAdmin);
      setIsCatalogPage(next.isCatalog);
      setPreviewThemeId(next.previewThemeId);
      setPreviewTransitionStyle(next.previewTransitionStyle);
      setIsPreviewMode(next.isPreviewMode);
      setGuestName(next.guestName);
      setSessionLabel(next.sessionLabel);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const babyFullName = displayData.baby.fullName?.trim() || 'Buah Hati Tercinta';
    const babyNickname = displayData.baby.nickname?.trim() || babyFullName;
    const childLabel = /\bputra\b/i.test(displayData.baby.childOrder)
      ? 'Putra'
      : /\bputri\b/i.test(displayData.baby.childOrder)
        ? 'Putri'
        : 'Buah Hati';
    const parentsLabel =
      displayData.parents.fatherName && displayData.parents.motherName
        ? ` (${childLabel} Bapak ${displayData.parents.fatherName} & Ibu ${displayData.parents.motherName})`
        : '';
    const scheduleLabel = displayData.event.dateDisplay ? ` pada ${displayData.event.dateDisplay}` : '';
    const venueLabel = displayData.event.venueName ? ` di ${displayData.event.venueName}` : '';

    const pageTitle = isAdminPage
      ? `Admin Undangan — ${babyFullName}`
      : isCatalogPage
        ? `Katalog Tema Undangan Aqiqah — ${babyNickname}`
        : guestName
          ? `Undangan Tasyakuran Aqiqah ${babyFullName} — Kepada Yth. ${guestName}`
          : `Undangan Tasyakuran Aqiqah — ${babyFullName}`;

    const pageDescription = isAdminPage
      ? `Halaman pengaturan pemilik acara undangan digital aqiqah ${babyFullName}.`
      : isCatalogPage
        ? `Pilihan tema undangan digital Tasyakuran Aqiqah ${babyFullName}.`
        : `${guestName ? `Kepada Yth. ${guestName}. ` : ''}Dengan memohon rahmat & ridho Allah SWT, kami mengundang Anda pada acara ${displayData.event.title} ${babyFullName}${parentsLabel}${scheduleLabel}${venueLabel}.`;

    document.title = pageTitle;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', pageDescription);
    updateMeta('meta[property="og:title"]', pageTitle);
    updateMeta('meta[property="og:description"]', pageDescription);
    updateMeta('meta[name="twitter:title"]', pageTitle);
    updateMeta('meta[name="twitter:description"]', pageDescription);
  }, [
    displayData.baby.fullName,
    displayData.baby.nickname,
    displayData.baby.childOrder,
    displayData.parents.fatherName,
    displayData.parents.motherName,
    displayData.event.title,
    displayData.event.dateDisplay,
    displayData.event.venueName,
    guestName,
    isAdminPage,
    isCatalogPage,
  ]);

  useEffect(() => {
    ambientMusic.configure({
      sourceType: displayData.music.sourceType,
      presetId: displayData.music.presetId,
      customUrl: displayData.music.customAudioUrl || '',
    });
  }, [displayData.music.sourceType, displayData.music.presetId, displayData.music.customAudioUrl]);

  useEffect(() => {
    if ((isAdminPage || isCatalogPage) && ambientMusic.isPlaying) {
      ambientMusic.pause();
      setIsMusicPlaying(false);
    }
  }, [isAdminPage, isCatalogPage]);

  useEffect(() => {
    if (isAdminPage || isCatalogPage) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAdminPage, isCatalogPage]);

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
      const lockMs = isPeel ? 1380 : 1260;
      transitionTimerRef.current = window.setTimeout(() => {
        setExitingIndex(null);
        isTransitioningRef.current = false;
      }, lockMs);
    },
    [activePages.length, isPeel, safeActiveIndex]
  );
  switchPageRef.current = switchPage;

  // Smart idle auto-scroll: when guest is not scrolling/interacting, gently glides through the invitation
  useEffect(() => {
    if (!isOpened || isAdminPage || isCatalogPage || isAutoScrollPaused) {
      if (isAutoScrollingRef.current) {
        isAutoScrollingRef.current = false;
        setIsAutoScrolling(false);
      }
      return;
    }

    const IDLE_RESUME_MS = 2400;
    const CASCADE_PX_PER_SEC = 34;
    const PAGED_INNER_PX_PER_SEC = 32;
    const PAGED_DWELL_MS = 5600;

    let rafId = 0;
    let prevTs = performance.now();
    lastInteractionAtRef.current = resumeAutoImmediatelyRef.current
      ? prevTs - (IDLE_RESUME_MS - 350)
      : prevTs;
    resumeAutoImmediatelyRef.current = false;
    let lastPageIdx = safeActiveIndexRef.current;
    let pageSettledAt = lastInteractionAtRef.current;

    const setScrollingFlag = (active: boolean) => {
      if (isAutoScrollingRef.current !== active) {
        isAutoScrollingRef.current = active;
        setIsAutoScrolling(active);
      }
    };

    const isAutoToggleTarget = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('[data-autoscroll-toggle="true"]'));

    const markUserActivity = (target: EventTarget | null) => {
      if (isAutoToggleTarget(target)) return;
      const now = performance.now();
      lastInteractionAtRef.current = now;
      pageSettledAt = now;
      setScrollingFlag(false);
    };

    const onWheel = (e: WheelEvent) => markUserActivity(e.target);
    const onTouchStart = (e: TouchEvent) => {
      if (!isAutoToggleTarget(e.target)) {
        isTouchActiveRef.current = true;
      }
      markUserActivity(e.target);
    };
    const onTouchEnd = () => {
      isTouchActiveRef.current = false;
      const now = performance.now();
      lastInteractionAtRef.current = now;
      pageSettledAt = now;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        markUserActivity(e.target);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => markUserActivity(e.target);
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'IFRAME') {
        markUserActivity(el);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('focusin', onFocusIn, { passive: true });

    const isBlocked = () => {
      if (isTouchActiveRef.current || isTransitioningRef.current) return true;
      if (document.body.dataset.galleryLightbox === 'true') return true;
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'IFRAME' ||
        active?.isContentEditable
      ) {
        return true;
      }
      return false;
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - prevTs, 0), 64);
      prevTs = now;

      const currIdx = safeActiveIndexRef.current;
      if (currIdx !== lastPageIdx) {
        lastPageIdx = currIdx;
        pageSettledAt = now;
        autoVirtualTopRef.current = 0;
      }

      if (isBlocked()) {
        lastInteractionAtRef.current = now;
        pageSettledAt = now;
        if (isScrollCascade && cascadeScrollRef.current) {
          autoVirtualTopRef.current = cascadeScrollRef.current.scrollTop;
        } else if (!isScrollCascade && activeLayerRef.current) {
          autoVirtualTopRef.current = activeLayerRef.current.scrollTop;
        }
        setScrollingFlag(false);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (now - lastInteractionAtRef.current < IDLE_RESUME_MS) {
        if (isScrollCascade && cascadeScrollRef.current) {
          autoVirtualTopRef.current = cascadeScrollRef.current.scrollTop;
        } else if (!isScrollCascade && activeLayerRef.current) {
          autoVirtualTopRef.current = activeLayerRef.current.scrollTop;
        }
        setScrollingFlag(false);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (isScrollCascade) {
        const scroller = cascadeScrollRef.current;
        if (scroller) {
          const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          if (maxScroll > 2 && scroller.scrollTop < maxScroll - 1.5) {
            if (Math.abs(autoVirtualTopRef.current - scroller.scrollTop) > 2.5) {
              autoVirtualTopRef.current = scroller.scrollTop;
            }
            autoVirtualTopRef.current = Math.min(
              maxScroll,
              autoVirtualTopRef.current + (CASCADE_PX_PER_SEC * dt) / 1000
            );
            scroller.scrollTop = autoVirtualTopRef.current;
            setScrollingFlag(true);
          } else {
            setScrollingFlag(false);
          }
        }
      } else {
        const layer = activeLayerRef.current;
        const total = totalPagesRef.current;
        if (layer) {
          const maxInner = Math.max(0, layer.scrollHeight - layer.clientHeight);
          if (maxInner > 6 && layer.scrollTop < maxInner - 1.5) {
            if (Math.abs(autoVirtualTopRef.current - layer.scrollTop) > 2.5) {
              autoVirtualTopRef.current = layer.scrollTop;
            }
            autoVirtualTopRef.current = Math.min(
              maxInner,
              autoVirtualTopRef.current + (PAGED_INNER_PX_PER_SEC * dt) / 1000
            );
            layer.scrollTop = autoVirtualTopRef.current;
            pageSettledAt = now;
            setScrollingFlag(true);
          } else if (currIdx < total - 1) {
            setScrollingFlag(true);
            const dwellRequired = maxInner > 6 ? 2200 : PAGED_DWELL_MS;
            if (
              now - pageSettledAt >= dwellRequired &&
              now - lastInteractionAtRef.current >= dwellRequired
            ) {
              pageSettledAt = now;
              lastInteractionAtRef.current = now;
              switchPageRef.current(currIdx + 1);
            }
          } else {
            setScrollingFlag(false);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('focusin', onFocusIn);
    };
  }, [isOpened, isAdminPage, isCatalogPage, isScrollCascade, isAutoScrollPaused]);

  // Keyboard navigation (disabled while gallery lightbox modal is open or in continuous vertical scroll)
  useEffect(() => {
    if (isAdminPage || isCatalogPage || !isOpened || isScrollCascade) return;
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
  }, [isAdminPage, isCatalogPage, isOpened, isScrollCascade, safeActiveIndex, switchPage]);

  // Reset internal scroll on page switch (paged modes only)
  useEffect(() => {
    if (isScrollCascade) return;
    const container = getCurrentScrollContainer();
    if (container) {
      container.scrollTop = 0;
    }
  }, [getCurrentScrollContainer, isScrollCascade, safeActiveIndex]);

  const handleCascadeScroll = useCallback(() => {
    const scroller = cascadeScrollRef.current;
    if (!scroller) return;
    const focalY = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.42;
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;

    for (let i = 0; i < activePages.length; i += 1) {
      const el = cascadeSectionRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= focalY && rect.bottom >= focalY) {
        bestIdx = i;
        break;
      }
      const center = (rect.top + rect.bottom) / 2;
      const dist = Math.abs(center - focalY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
  }, [activePages.length]);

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
    if (displayData.music.enabled) {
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
    if (cascadeScrollRef.current) {
      cascadeScrollRef.current.scrollTop = 0;
    }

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

  const handleToggleAutoScroll = () => {
    setIsAutoScrollPaused((prev) => {
      const next = !prev;
      if (!next) {
        resumeAutoImmediatelyRef.current = true;
      }
      return next;
    });
  };

  const persistSettingsToServer = useCallback(
    async (
      targetData: InvitationData,
      pinAction: 'keep' | 'set' | 'clear' = 'keep',
      newPin?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      setSaveSyncStatus('saving');
      const res = await saveServerSettings({
        data: targetData,
        adminPin: activeAdminPinRef.current,
        pinAction,
        newPin,
        seedAamiin: aamiinCount,
      });

      if (res.ok) {
        setSaveSyncStatus('saved');
        if (typeof res.hasAdminPin === 'boolean') {
          setHasServerPin(res.hasAdminPin);
        }
        if (pinAction === 'set') {
          activeAdminPinRef.current = (newPin ?? '').trim();
        } else if (pinAction === 'clear') {
          activeAdminPinRef.current = '';
        }
        return { ok: true };
      }

      if (res.unauthorized) {
        setSaveSyncStatus('error');
        setHasServerPin(true);
        return { ok: false, error: res.error || 'Sesi PIN Admin perlu dibuka ulang.' };
      }

      if (res.offline) {
        setSaveSyncStatus('local');
        return { ok: false, error: res.error };
      }

      setSaveSyncStatus('error');
      return { ok: false, error: res.error || 'Gagal menyimpan ke database server.' };
    },
    [aamiinCount]
  );

  const handleChangeData = (next: InvitationData) => {
    latestDataRef.current = next;
    setData(next);
    saveInvitationData(next);

    if (serverStatus === 'connected') {
      if (saveDebounceTimerRef.current) {
        window.clearTimeout(saveDebounceTimerRef.current);
      }
      setSaveSyncStatus('saving');
      saveDebounceTimerRef.current = window.setTimeout(() => {
        void persistSettingsToServer(latestDataRef.current, 'keep');
      }, 650);
    } else if (serverStatus !== 'checking') {
      setSaveSyncStatus('local');
    }
  };

  const handleSaveNow = async (): Promise<boolean> => {
    if (saveDebounceTimerRef.current) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }
    if (serverStatus !== 'connected') return false;
    const res = await persistSettingsToServer(latestDataRef.current, 'keep');
    return res.ok;
  };

  const handleVerifyAdminPin = async (pin: string): Promise<{ ok: boolean; error?: string }> => {
    if (serverStatus === 'connected') {
      const res = await verifyServerPin(pin);
      if (res.ok && res.valid) {
        activeAdminPinRef.current = pin.trim();
        return { ok: true };
      }
      return { ok: false, error: res.error || 'PIN tidak sesuai. Coba lagi.' };
    }

    if (pin === data.appearance.adminPin) {
      return { ok: true };
    }
    return { ok: false, error: 'PIN tidak sesuai. Coba lagi.' };
  };

  const handleUpdateAdminPin = async (newPin: string): Promise<{ ok: boolean; error?: string }> => {
    const cleanPin = newPin.trim();
    if (saveDebounceTimerRef.current) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }

    if (serverStatus === 'connected') {
      return persistSettingsToServer(
        latestDataRef.current,
        cleanPin ? 'set' : 'clear',
        cleanPin
      );
    }

    handleChangeData({
      ...latestDataRef.current,
      appearance: { ...latestDataRef.current.appearance, adminPin: cleanPin },
    });
    return { ok: true };
  };

  const handleResetData = () => {
    if (saveDebounceTimerRef.current) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }
    const restored = resetInvitationData();
    latestDataRef.current = restored;
    setData(restored);
    if (serverStatus === 'connected') {
      void persistSettingsToServer(restored, 'keep');
    }
  };

  const handleAddWish = async (wish: RsvpWish): Promise<WishSubmitResult> => {
    const optimistic = [wish, ...wishes];
    setWishes(optimistic);

    if (isPreviewMode) {
      return { savedTo: 'preview' };
    }

    saveWishes(optimistic);

    const res = await submitServerWish(wish);
    if (res.ok) {
      if (serverStatus !== 'connected') {
        setServerStatus('connected');
      }
      if (Array.isArray(res.wishes)) {
        setWishes(res.wishes);
        saveWishes(res.wishes);
      }
      return { savedTo: 'server' };
    }

    return {
      savedTo: 'local',
      error: res.offline ? undefined : res.error || 'Gagal menyimpan ke database server.',
    };
  };

  const handleDeleteWish = (id: string) => {
    const optimistic = wishes.filter((w) => w.id !== id);
    setWishes(optimistic);
    saveWishes(optimistic);

    if (serverStatus === 'connected') {
      void deleteServerWish(id, activeAdminPinRef.current).then((res) => {
        if (res.ok && Array.isArray(res.wishes)) {
          setWishes(res.wishes);
          saveWishes(res.wishes);
        }
      });
    }
  };

  const handleResetWishes = () => {
    const restored = resetWishes();
    setWishes(restored);

    if (serverStatus === 'connected') {
      void resetServerWishes(restored, activeAdminPinRef.current).then((res) => {
        if (res.ok && Array.isArray(res.wishes)) {
          setWishes(res.wishes);
          saveWishes(res.wishes);
        }
      });
    }
  };

  const handleTapAamiin = () => {
    const prevCount = aamiinCount;
    const optimistic = prevCount + 1;
    setAamiinCount(optimistic);

    if (isPreviewMode) {
      return;
    }

    saveAamiinCount(optimistic);

    void incrementServerAamiin(prevCount).then((res) => {
      if (res.ok && typeof res.aamiinCount === 'number') {
        if (serverStatus !== 'connected') {
          setServerStatus('connected');
        }
        setAamiinCount(res.aamiinCount);
        saveAamiinCount(res.aamiinCount);
      }
    });
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminPage(true);
    setIsCatalogPage(false);
    setIsPreviewMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCatalog = () => {
    window.history.pushState({}, '', '/katalog');
    setIsAdminPage(false);
    setIsCatalogPage(true);
    setIsPreviewMode(false);
    setIsDoorsOpening(false);
    setIsOpened(false);
    setExitingIndex(null);
    setActiveIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenThemePreview = (themeId: ThemeId, resetCover = true) => {
    const url = new URL(window.location.origin + '/');
    if (guestName) url.searchParams.set('to', guestName);
    url.searchParams.set('tema', themeId);
    if (previewTransitionStyle) url.searchParams.set('transisi', previewTransitionStyle);
    url.searchParams.set('preview', '1');
    if (resetCover) {
      window.history.pushState({}, '', url.pathname + url.search);
      setIsDoorsOpening(false);
      setIsOpened(false);
      setExitingIndex(null);
      setActiveIndex(0);
      window.scrollTo({ top: 0 });
    } else {
      window.history.replaceState({}, '', url.pathname + url.search);
    }
    setIsAdminPage(false);
    setIsCatalogPage(false);
    setPreviewThemeId(themeId);
    setIsPreviewMode(true);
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
    setIsCatalogPage(false);
    setIsPreviewMode(false);
    setPreviewThemeId(null);
    setPreviewTransitionStyle(null);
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
        serverStatus={serverStatus}
        saveSyncStatus={saveSyncStatus}
        hasServerPin={hasServerPin}
        getAdminPin={() => activeAdminPinRef.current}
        onVerifyPin={handleVerifyAdminPin}
        onUpdatePin={handleUpdateAdminPin}
        onSaveNow={handleSaveNow}
        onChangeData={handleChangeData}
        onResetData={handleResetData}
        onDeleteWish={handleDeleteWish}
        onResetWishes={handleResetWishes}
        onNavigateToInvitation={navigateToInvitation}
      />
    );
  }

  if (isCatalogPage) {
    return (
      <ThemeCatalogPage
        data={data}
        currentServerThemeId={data.appearance.themeId}
        onOpenTheme={(themeId) => handleOpenThemePreview(themeId, true)}
      />
    );
  }

  const renderPageContent = (page: PageDef, isExitingLayer = false) => {
    switch (page.id) {
      case 'profil':
        return <BabyProfileSection data={displayData} guestName={guestName} />;
      case 'acara':
        return <EventScheduleSection data={displayData} />;
      case 'doa':
        return (
          <DoaGallerySection
            data={displayData}
            aamiinCount={aamiinCount}
            onTapAamiin={handleTapAamiin}
          />
        );
      case 'galeri':
        return (
          <GallerySection
            babyNickname={displayData.baby.nickname}
            items={displayData.gallery}
            isExiting={isExitingLayer}
            cascadeMode={isScrollCascade}
          />
        );
      case 'rsvp':
        return (
          <RsvpWishesSection
            babyNickname={displayData.baby.nickname}
            initialGuestName={guestName}
            confettiColors={activeTheme.confettiColors}
            wishes={wishes}
            onSubmitWish={handleAddWish}
          />
        );
      case 'kado':
        return (
          <DigitalGiftSection
            data={displayData}
            onNavigateToAdmin={isPreviewMode ? undefined : navigateToAdmin}
          />
        );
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
    // Keep inner elements frozen on outgoing sheet so exit stays crisp, while allowing incoming pages' icons & cards to blossom
    const suppressInnerAnim = role === 'out';
    const hasOwnOpaqueGround = isPeel || Boolean(exitingPage);
    const classicAnim =
      !isPeel && exitingPage
        ? getStageAnimClass(displayData.appearance.transitionStyle, role, transitionDir)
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
        className={`peel-sheet-layer stage-content absolute inset-0 overflow-hidden ${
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

        {displayData.features.enableOrnaments && (
          <>
            <span className="page-frame-outer" aria-hidden="true" />
            <span className="page-frame-inner" aria-hidden="true" />
            <span className="page-diamond page-diamond-top" aria-hidden="true" />
            <span className="page-diamond page-diamond-bottom" aria-hidden="true" />
          </>
        )}

        <div
          ref={role === 'in' ? activeLayerRef : undefined}
          className={`absolute top-[28px] bottom-[28px] left-[22px] right-[22px] sm:left-[28px] sm:right-[28px] z-[4] overflow-x-hidden flex flex-col ${
            disableTouchScroller ? 'overflow-hidden' : 'overflow-y-auto'
          }`}
        >
          <div className="my-auto pt-9 pb-4 sm:pt-11 sm:pb-6 w-full">
            {renderPageContent(page, role === 'out')}
          </div>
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
      data-theme={displayData.appearance.themeId}
      onPointerMove={handlePointerMove}
      className="h-[100dvh] w-full text-t-ink relative overflow-hidden select-none sm:select-auto"
    >
      {/* Crossfading Quiet-Luxury Silk Backgrounds (Base mood stays opaque to prevent alpha-bleed flash!) */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-t-bg" aria-hidden="true">
        {BG_MOOD_CLASSES.map((moodClass, idx) => (
          <div
            key={moodClass}
            className={`absolute inset-0 transition-opacity duration-[1250ms] ease-in-out ${moodClass} ${
              idx === 0 || idx === activeMoodIdx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 silk-grain" />

        {/* Subtle Desktop Warm Champagne Candlelight Sheen */}
        <div
          className="hidden md:block absolute inset-0 opacity-70"
          style={{
            background: `radial-gradient(620px circle at ${pointerGlow.x}% ${pointerGlow.y}%, rgba(214, 177, 115, 0.12), transparent 68%)`,
          }}
        />

        {/* Diffuse Parallax Daylight Washes (Pure Radial Gradient, no infinite idle repaint loop) */}
        <div
          className="absolute -top-36 -left-32 w-[38rem] h-[38rem] rounded-full opacity-55 transition-transform duration-[1300ms] ease-out"
          style={{
            background: 'radial-gradient(circle, var(--t-glow-a) 0%, transparent 68%)',
            transform: `translate3d(${safeActiveIndex * 24}px, ${safeActiveIndex * 18}px, 0)`,
          }}
        />
        <div
          className="absolute -bottom-36 -right-32 w-[40rem] h-[40rem] rounded-full opacity-52 transition-transform duration-[1300ms] ease-out"
          style={{
            background: 'radial-gradient(circle, var(--t-glow-b) 0%, transparent 68%)',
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
      {isOpened && displayData.features.enablePetals && (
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
        data={displayData}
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
        musicEnabled={displayData.music.enabled}
        musicTitle={displayData.music.title}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={handleToggleMusic}
        isAutoScrollPaused={isAutoScrollPaused}
        isAutoScrolling={isAutoScrolling}
        onToggleAutoScroll={handleToggleAutoScroll}
      />

      {/* Customer Live Theme Preview Switcher (Hanya muncul di mode ?tema=... / ?preview=1) */}
      {isPreviewMode && (
        <PreviewThemeBar
          activeThemeId={displayData.appearance.themeId}
          onSelectTheme={(themeId) => handleOpenThemePreview(themeId, false)}
          onOpenCatalog={navigateToCatalog}
        />
      )}

      {/* Mode Continuous Top-to-Bottom Scroll Cascade Reveal */}
      {showStage && isScrollCascade && (
        <main
          className={`relative z-10 h-[100dvh] w-full overflow-hidden ${
            isDoorsOpening && !isOpened ? 'stage-cover-bloom pointer-events-none' : ''
          }`}
        >
          {displayData.features.enableOrnaments && (
            <>
              <span className="page-frame-outer" aria-hidden="true" />
              <span className="page-frame-inner" aria-hidden="true" />
              <span className="page-diamond page-diamond-top" aria-hidden="true" />
              <span className="page-diamond page-diamond-bottom" aria-hidden="true" />
            </>
          )}

          <div
            ref={cascadeScrollRef}
            onScroll={handleCascadeScroll}
            className="stage-content cascade-mode cascade-scroll-window absolute top-[48px] bottom-[28px] left-[22px] right-[22px] sm:left-[28px] sm:right-[28px] z-[4] overflow-y-auto overflow-x-hidden"
          >
            {activePages.map((page, idx) => (
              <React.Fragment key={`cascade-${page.id}`}>
                {idx > 0 && (
                  <div className="px-8 flex items-center justify-center gap-3 opacity-75">
                    <span className="hairline-divider w-20 sm:w-32" />
                    <span className="w-2 h-2 rotate-45 bg-t-accent/75 shrink-0" />
                    <span className="hairline-divider w-20 sm:w-32" />
                  </div>
                )}
                <CascadeSection
                  index={idx}
                  isFirst={idx === 0}
                  scrollRootRef={cascadeScrollRef}
                  registerSectionRef={(i, el) => {
                    cascadeSectionRefs.current[i] = el;
                  }}
                >
                  {renderPageContent(page, false)}
                </CascadeSection>
              </React.Fragment>
            ))}
          </div>
        </main>
      )}

      {/* Stage: Smooth 60fps 2D-Isolated GPU Page Peel (default) OR other selectable transitions */}
      {showStage && !isScrollCascade && (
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