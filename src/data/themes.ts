export type ThemeId = 'ivory' | 'rose' | 'blue' | 'sage' | 'terracotta';
export type HeadingFontStyle = 'script' | 'serif' | 'modern';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  tagline: string;
  recommendedFor: string;
  defaultIllustration: string;
  swatches: {
    bg: string;
    primary: string;
    primaryDark: string;
    accent: string;
    blush: string;
  };
  confettiColors: string[];
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  ivory: {
    id: 'ivory',
    name: 'Pure Ivory, Green & Sunlit Gold',
    tagline: 'Dominan putih bersih yang mewah dengan aksen hijau zamrud segar & kuning keemasan',
    recommendedFor: 'Putih Mewah • Hijau & Kuning',
    defaultIllustration: '/images/baby-girl-illustration.jpg',
    swatches: {
      bg: '#FFFFFF',
      primary: '#2D7A4E',
      primaryDark: '#1B5635',
      accent: '#DFB634',
      blush: '#EFF6EE',
    },
    confettiColors: ['#2D7A4E', '#E8C347', '#F7E28B', '#FFFFFF'],
  },
  rose: {
    id: 'rose',
    name: 'Bordeaux Wine & Champagne Gold',
    tagline: 'Mewah, hangat, dan megah dengan beludru maroon gelap & kilau emas champagne',
    recommendedFor: 'Bayi Perempuan • Royal Luxury',
    defaultIllustration: '/images/baby-girl-illustration.jpg',
    swatches: {
      bg: '#1E0B12',
      primary: '#D79DA2',
      primaryDark: '#F0CCC6',
      accent: '#D6B173',
      blush: '#3A1624',
    },
    confettiColors: ['#EBD099', '#D6B173', '#D79DA2', '#FBF3E6'],
  },
  blue: {
    id: 'blue',
    name: 'Midnight Navy & Champagne Gold',
    tagline: 'Anggun, tenang, dan berwibawa dalam balutan biru malam pekat & foil emas',
    recommendedFor: 'Bayi Laki-laki • Royal Luxury',
    defaultIllustration: '/images/baby-boy-illustration.jpg',
    swatches: {
      bg: '#0B1424',
      primary: '#8FB4DE',
      primaryDark: '#C6DCF5',
      accent: '#D3B47C',
      blush: '#16263F',
    },
    confettiColors: ['#EAD29E', '#D3B47C', '#8FB4DE', '#F7F4EB'],
  },
  sage: {
    id: 'sage',
    name: 'Royal Emerald & Champagne Gold',
    tagline: 'Islami klasik nan megah dengan zamrud tua pekat serta aksen emas murni',
    recommendedFor: 'Netral / Islami Royal',
    defaultIllustration: '/images/baby-sage-illustration.svg',
    swatches: {
      bg: '#0A1B14',
      primary: '#8FBF9C',
      primaryDark: '#C2E6CC',
      accent: '#D3B176',
      blush: '#163326',
    },
    confettiColors: ['#EAD197', '#D3B176', '#8FBF9C', '#F6F4E9'],
  },
  terracotta: {
    id: 'terracotta',
    name: 'Espresso Bronze & Champagne Gold',
    tagline: 'Hangat, eksklusif, dan berkelas dengan nuansa cokelat perunggu & emas tua',
    recommendedFor: 'Couture Heritage',
    defaultIllustration: '/images/baby-terracotta-illustration.svg',
    swatches: {
      bg: '#1D120C',
      primary: '#D49C7C',
      primaryDark: '#F0C7AA',
      accent: '#D7B174',
      blush: '#38231A',
    },
    confettiColors: ['#ECD198', '#D7B174', '#D49C7C', '#FAF1E4'],
  },
};

export const THEME_LIST: ThemePreset[] = Object.values(THEME_PRESETS);
