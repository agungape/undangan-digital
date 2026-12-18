import { DEFAULT_INVITATION_DATA, DEFAULT_WISHES } from '../data/defaultInvitation';
import { HeadingFontStyle, THEME_PRESETS, ThemeId } from '../data/themes';
import { InvitationData, PageTransitionStyle, RsvpWish } from '../types/invitation';

export const DEFAULT_AAMIIN_COUNT = 48;
export { DEFAULT_WISHES };

const INVITATION_STORAGE_KEY = 'aqiqah_invitation_data_v1';
const WISHES_STORAGE_KEY = 'aqiqah_wishes_v1';
const AAMIIN_STORAGE_KEY = 'aqiqah_aamiin_count_v1';
const VIDEO_PEEL_MIGRATION_KEY = 'aqiqah_video_peel_v1';
const IVORY_PRESET_MIGRATION_KEY = 'aqiqah_ivory_preset_v1';
const GALLERY_DEFAULT_MIGRATION_KEY = 'aqiqah_gallery_enabled_v1';

export function normalizeInvitationData(
  parsed: Partial<InvitationData>,
  options?: { fromServer?: boolean }
): InvitationData {
  const fromServer = Boolean(options?.fromServer);
  const appearance = { ...DEFAULT_INVITATION_DATA.appearance, ...(parsed.appearance ?? {}) };

  const storedStyle = appearance.transitionStyle as string;
  if (storedStyle === 'morph' || storedStyle === 'layered-reveal') {
    appearance.transitionStyle = 'book-turn';
  }

  if (!fromServer) {
    if (!localStorage.getItem(VIDEO_PEEL_MIGRATION_KEY)) {
      appearance.transitionStyle = 'book-turn';
      localStorage.setItem(VIDEO_PEEL_MIGRATION_KEY, '1');
    }

    if (!localStorage.getItem(IVORY_PRESET_MIGRATION_KEY)) {
      appearance.themeId = 'ivory';
      appearance.transitionStyle = 'book-turn';
      localStorage.setItem(IVORY_PRESET_MIGRATION_KEY, '1');
    }
  }

  const rawFeatures = parsed.features ?? ({} as Partial<InvitationData['features']>);
  const features = {
    showNameMeanings: rawFeatures.showNameMeanings ?? DEFAULT_INVITATION_DATA.features.showNameMeanings,
    showCountdown: rawFeatures.showCountdown ?? DEFAULT_INVITATION_DATA.features.showCountdown,
    showRundown: rawFeatures.showRundown ?? DEFAULT_INVITATION_DATA.features.showRundown,
    showMapEmbed: rawFeatures.showMapEmbed ?? DEFAULT_INVITATION_DATA.features.showMapEmbed,
    showQrLocation: rawFeatures.showQrLocation ?? DEFAULT_INVITATION_DATA.features.showQrLocation,
    showDoa: rawFeatures.showDoa ?? DEFAULT_INVITATION_DATA.features.showDoa,
    showGallery: rawFeatures.showGallery ?? DEFAULT_INVITATION_DATA.features.showGallery,
    showRsvp: rawFeatures.showRsvp ?? DEFAULT_INVITATION_DATA.features.showRsvp,
    enableOrnaments: rawFeatures.enableOrnaments ?? DEFAULT_INVITATION_DATA.features.enableOrnaments,
    enablePetals: rawFeatures.enablePetals ?? DEFAULT_INVITATION_DATA.features.enablePetals,
  };

  let gallery = Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_INVITATION_DATA.gallery;

  if (!fromServer && !localStorage.getItem(GALLERY_DEFAULT_MIGRATION_KEY)) {
    features.showGallery = true;
    const isLegacyStub =
      gallery.length <= 2 && gallery.some((item) => item.imageUrl === '/images/floral-wreath.svg');
    if (isLegacyStub || gallery.length === 0) {
      gallery = DEFAULT_INVITATION_DATA.gallery;
    }
    localStorage.setItem(GALLERY_DEFAULT_MIGRATION_KEY, '1');
  }

  const rawBaby = parsed.baby ?? ({} as Partial<InvitationData['baby']>);
  const rawParents = parsed.parents ?? ({} as Partial<InvitationData['parents']>);
  const rawMusic = parsed.music ?? ({} as Partial<InvitationData['music']>);
  const rawShare = parsed.shareTemplate ?? ({} as Partial<InvitationData['shareTemplate']>);

  return {
    appearance,
    features,
    baby: {
      nickname: rawBaby.nickname ?? DEFAULT_INVITATION_DATA.baby.nickname,
      fullName: rawBaby.fullName ?? DEFAULT_INVITATION_DATA.baby.fullName,
      nameMeanings: Array.isArray(rawBaby.nameMeanings)
        ? rawBaby.nameMeanings
        : DEFAULT_INVITATION_DATA.baby.nameMeanings,
      childOrder: rawBaby.childOrder ?? DEFAULT_INVITATION_DATA.baby.childOrder,
      photoUrl: rawBaby.photoUrl ?? DEFAULT_INVITATION_DATA.baby.photoUrl,
    },
    parents: {
      fatherName: rawParents.fatherName ?? DEFAULT_INVITATION_DATA.parents.fatherName,
      motherName: rawParents.motherName ?? DEFAULT_INVITATION_DATA.parents.motherName,
      familyNote: rawParents.familyNote ?? DEFAULT_INVITATION_DATA.parents.familyNote,
    },
    event: { ...DEFAULT_INVITATION_DATA.event, ...(parsed.event ?? {}) },
    gift: { ...DEFAULT_INVITATION_DATA.gift, ...(parsed.gift ?? {}) },
    gallery,
    music: {
      enabled: rawMusic.enabled ?? DEFAULT_INVITATION_DATA.music.enabled,
      sourceType: rawMusic.sourceType ?? DEFAULT_INVITATION_DATA.music.sourceType,
      presetId: rawMusic.presetId ?? DEFAULT_INVITATION_DATA.music.presetId,
      title: rawMusic.title ?? DEFAULT_INVITATION_DATA.music.title,
      customAudioUrl: rawMusic.customAudioUrl ?? DEFAULT_INVITATION_DATA.music.customAudioUrl,
      uploadedFileName: rawMusic.uploadedFileName ?? DEFAULT_INVITATION_DATA.music.uploadedFileName,
    },
    shareTemplate: {
      defaultGuestName:
        rawShare.defaultGuestName ?? DEFAULT_INVITATION_DATA.shareTemplate.defaultGuestName,
      guestListText:
        typeof rawShare.guestListText === 'string'
          ? rawShare.guestListText
          : DEFAULT_INVITATION_DATA.shareTemplate.guestListText,
      sessionLabel:
        typeof rawShare.sessionLabel === 'string'
          ? rawShare.sessionLabel
          : DEFAULT_INVITATION_DATA.shareTemplate.sessionLabel,
      whatsappMessage: (() => {
        const rawMsg = rawShare.whatsappMessage;
        if (!rawMsg) return DEFAULT_INVITATION_DATA.shareTemplate.whatsappMessage;
        // Bersihkan salah ketik tak sengaja tepat di awal kata salam (mis. "nama_Assalamu...")
        const msg = rawMsg.replace(/^nama(?=_?Assalamu)/i, '');
        const legacyPlainBlock =
          'Hari/Tgl : [TANGGAL_ACARA]\nPukul    : [WAKTU_ACARA]\nTempat   : [LOKASI_ACARA]';
        const legacyMonoBlock = `\`\`\`\n${legacyPlainBlock}\n\`\`\``;
        const legacyUnicodeBulletBlock =
          '▪ *Hari / Tanggal :* [TANGGAL_ACARA]\n▪ *Pukul / Waktu :* [WAKTU_ACARA]\n▪ *Lokasi Acara :* [LOKASI_ACARA]';
        const legacyBrokenQuestionBlock =
          '? *Hari / Tanggal :* [TANGGAL_ACARA]\n? *Pukul / Waktu :* [WAKTU_ACARA]\n? *Lokasi Acara :* [LOKASI_ACARA]';
        // Auto-upgrade untouched system default templates to clean native WhatsApp bullet format
        if (
          msg.includes(legacyMonoBlock) ||
          msg.includes(legacyPlainBlock) ||
          msg.includes(legacyUnicodeBulletBlock) ||
          msg.includes(legacyBrokenQuestionBlock)
        ) {
          return DEFAULT_INVITATION_DATA.shareTemplate.whatsappMessage;
        }
        return msg;
      })(),
    },
  };
}

export function loadInvitationData(): InvitationData {
  try {
    const raw = localStorage.getItem(INVITATION_STORAGE_KEY);
    if (!raw) return DEFAULT_INVITATION_DATA;
    return normalizeInvitationData(JSON.parse(raw) as Partial<InvitationData>);
  } catch {
    return DEFAULT_INVITATION_DATA;
  }
}

export function saveInvitationData(data: InvitationData): void {
  try {
    localStorage.setItem(INVITATION_STORAGE_KEY, JSON.stringify(data));
    localStorage.setItem(VIDEO_PEEL_MIGRATION_KEY, '1');
    localStorage.setItem(IVORY_PRESET_MIGRATION_KEY, '1');
    localStorage.setItem(GALLERY_DEFAULT_MIGRATION_KEY, '1');
  } catch {
    // Ignore quota errors cleanly
  }
}

export function resetInvitationData(): InvitationData {
  try {
    localStorage.removeItem(INVITATION_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_INVITATION_DATA;
}

export function loadWishes(): RsvpWish[] {
  try {
    const raw = localStorage.getItem(WISHES_STORAGE_KEY);
    if (!raw) return DEFAULT_WISHES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_WISHES;
  } catch {
    return DEFAULT_WISHES;
  }
}

export function saveWishes(wishes: RsvpWish[]): void {
  try {
    localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // Ignore
  }
}

export function resetWishes(): RsvpWish[] {
  try {
    localStorage.removeItem(WISHES_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_WISHES;
}

export function loadAamiinCount(): number {
  try {
    const raw = localStorage.getItem(AAMIIN_STORAGE_KEY);
    const num = raw ? Number(raw) : NaN;
    return Number.isFinite(num) && num >= 0 ? num : 48;
  } catch {
    return 48;
  }
}

export function saveAamiinCount(count: number): void {
  try {
    localStorage.setItem(AAMIIN_STORAGE_KEY, String(count));
  } catch {
    // Ignore
  }
}

export interface UrlState {
  guestName: string;
  isAdmin: boolean;
  isCatalog: boolean;
  isGuestGenerator: boolean;
  previewThemeId: ThemeId | null;
  previewTransitionStyle: PageTransitionStyle | null;
  isPreviewMode: boolean;
  sessionLabel: string;
}

const VALID_TRANSITIONS: PageTransitionStyle[] = [
  'book-turn',
  'scroll-cascade',
  'depth-blur',
  'editorial-slide',
  'luxury-fade',
  'vertical-curtain',
];

function parseThemeParam(raw: string | null): ThemeId | null {
  if (!raw) return null;
  const candidate = raw.trim().toLowerCase() as ThemeId;
  return candidate in THEME_PRESETS ? candidate : null;
}

function parseTransitionParam(raw: string | null): PageTransitionStyle | null {
  if (!raw) return null;
  const candidate = raw.trim().toLowerCase() as PageTransitionStyle;
  return VALID_TRANSITIONS.includes(candidate) ? candidate : null;
}

export function getUrlState(): UrlState {
  if (typeof window === 'undefined') {
    return {
      guestName: '',
      isAdmin: false,
      isCatalog: false,
      isGuestGenerator: false,
      previewThemeId: null,
      previewTransitionStyle: null,
      isPreviewMode: false,
      sessionLabel: '',
    };
  }
  const params = new URLSearchParams(window.location.search);
  const to = (
    params.get('to') ||
    params.get('kepada') ||
    params.get('untuk') ||
    params.get('tamu') ||
    ''
  ).trim();
  const mode = (params.get('mode') || '').toLowerCase();
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const sessionLabel = (params.get('sesi') || '').trim();

  const isAdmin =
    pathname === '/admin' ||
    pathname.endsWith('/admin') ||
    mode === 'admin' ||
    mode === 'editor' ||
    hash === '#admin' ||
    hash === '#/admin' ||
    hash === '#editor';

  const isCatalog =
    !isAdmin &&
    (pathname === '/katalog' ||
      pathname.endsWith('/katalog') ||
      pathname === '/tema' ||
      pathname.endsWith('/tema') ||
      pathname === '/koleksi' ||
      pathname.endsWith('/koleksi') ||
      mode === 'katalog' ||
      mode === 'catalog' ||
      mode === 'tema' ||
      hash === '#katalog' ||
      hash === '#/katalog');

  const isGuestGenerator =
    !isAdmin &&
    !isCatalog &&
    (pathname === '/tamu' ||
      pathname.endsWith('/tamu') ||
      pathname === '/kirim' ||
      pathname.endsWith('/kirim') ||
      pathname === '/generator-tamu' ||
      pathname.endsWith('/generator-tamu') ||
      mode === 'tamu' ||
      mode === 'kirim' ||
      mode === 'generator' ||
      hash === '#tamu' ||
      hash === '#/tamu' ||
      hash === '#kirim');

  const previewThemeId = parseThemeParam(params.get('tema') || params.get('theme'));
  const previewTransitionStyle = parseTransitionParam(
    params.get('transisi') || params.get('transition')
  );
  const previewFlag = (params.get('preview') || '').toLowerCase();
  const isPreviewMode =
    !isAdmin &&
    !isCatalog &&
    !isGuestGenerator &&
    (Boolean(previewThemeId) || previewFlag === '1' || previewFlag === 'true');

  return {
    guestName: to,
    isAdmin,
    isCatalog,
    isGuestGenerator,
    previewThemeId,
    previewTransitionStyle,
    isPreviewMode,
    sessionLabel,
  };
}

export function buildCatalogUrl(): string {
  return `${window.location.origin}/katalog`;
}

export function buildGuestGeneratorUrl(): string {
  return `${window.location.origin}/tamu`;
}

export function buildThemePreviewUrl(themeId: ThemeId): string {
  const url = new URL(window.location.origin + '/');
  url.searchParams.set('tema', themeId);
  url.searchParams.set('preview', '1');
  return url.toString();
}

export function buildGuestInvitationUrl(guestName: string, sessionLabel?: string): string {
  const url = new URL(window.location.origin + '/');
  if (guestName.trim()) {
    url.searchParams.set('to', guestName.trim());
  }
  if (sessionLabel && sessionLabel.trim()) {
    url.searchParams.set('sesi', sessionLabel.trim());
  }
  return url.toString();
}

export function getBabyDisplayName(
  baby: Pick<InvitationData['baby'], 'fullName' | 'nickname'>,
  fallback = 'Buah Hati Tercinta'
): string {
  return baby.fullName.trim() || baby.nickname.trim() || fallback;
}

export function getHeadingFontClass(style: HeadingFontStyle, size: 'cover' | 'hero' = 'cover'): string {
  if (style === 'serif') {
    return size === 'hero'
      ? 'font-royal italic font-semibold text-4xl sm:text-5xl md:text-6xl'
      : 'font-royal italic font-semibold text-4xl sm:text-5xl';
  }
  if (style === 'modern') {
    return size === 'hero'
      ? 'font-sans font-semibold tracking-wide text-3xl sm:text-5xl md:text-6xl'
      : 'font-sans font-semibold tracking-wide text-3xl sm:text-4xl';
  }
  return size === 'hero'
    ? 'font-script font-semibold text-5xl sm:text-6xl md:text-[4.25rem]'
    : 'font-script font-semibold text-[2.75rem] sm:text-5xl md:text-[3.5rem]';
}
