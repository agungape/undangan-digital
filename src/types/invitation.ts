import { HeadingFontStyle, ThemeId } from '../data/themes';
import { MusicPresetId, MusicSourceType } from '../utils/audioPlayer';

export type PageTransitionStyle =
  | 'book-turn'
  | 'scroll-cascade'
  | 'depth-blur'
  | 'editorial-slide'
  | 'luxury-fade'
  | 'vertical-curtain';

export interface NameMeaningItem {
  word: string;
  arabic?: string;
  meaning: string;
}

export interface RundownItem {
  id: string;
  time: string;
  title: string;
  description: string;
}

export interface GiftAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  type: 'bank' | 'ewallet';
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  dateLabel?: string;
}

export interface RsvpWish {
  id: string;
  name: string;
  relation: string;
  attendance: 'hadir' | 'ragu' | 'tidak_hadir';
  guestCount: number;
  message: string;
  createdAt: string;
}

export interface FeatureToggles {
  showNameMeanings: boolean;
  showCountdown: boolean;
  showRundown: boolean;
  showMapEmbed: boolean;
  showQrLocation: boolean;
  showDoa: boolean;
  showGallery: boolean;
  showRsvp: boolean;
  enableOrnaments: boolean;
  enablePetals: boolean;
}

export interface AppearanceSettings {
  themeId: ThemeId;
  headingStyle: HeadingFontStyle;
  transitionStyle: PageTransitionStyle;
  adminPin: string;
  showFooterAdminLink: boolean;
}

export interface InvitationData {
  appearance: AppearanceSettings;
  features: FeatureToggles;
  baby: {
    nickname: string;
    fullName: string;
    nameMeanings: NameMeaningItem[];
    childOrder: string;
    photoUrl: string;
  };
  parents: {
    fatherName: string;
    motherName: string;
    familyNote: string;
  };
  event: {
    title: string;
    subtitle: string;
    dateISO: string;
    endTimeLabel: string;
    dateDisplay: string;
    hijriDateDisplay: string;
    timeDisplay: string;
    venueName: string;
    address: string;
    city: string;
    mapsUrl: string;
    mapsEmbedQuery: string;
    dressCode: string;
    rundown: RundownItem[];
  };
  gift: {
    enabled: boolean;
    introText: string;
    accounts: GiftAccount[];
    shippingAddress: string;
    shippingRecipient: string;
    whatsappConfirmNumber: string;
  };
  gallery: GalleryItem[];
  music: {
    enabled: boolean;
    sourceType: MusicSourceType;
    presetId: MusicPresetId;
    title: string;
    customAudioUrl: string;
    uploadedFileName?: string;
  };
  shareTemplate: {
    defaultGuestName: string;
    whatsappMessage: string;
    guestListText: string;
    sessionLabel: string;
  };
}
