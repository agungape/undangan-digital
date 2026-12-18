import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Baby,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileAudio,
  Gift,
  Heart,
  ImagePlus,
  LayoutDashboard,
  Link2,
  Lock,
  MessageSquareHeart,
  Music2,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  Users,
  Wand2,
} from 'lucide-react';
import { HeadingFontStyle, THEME_LIST, THEME_PRESETS, ThemeId } from '../data/themes';
import { FeatureToggles, InvitationData, PageTransitionStyle, RsvpWish } from '../types/invitation';
import { ambientMusic, MUSIC_PRESETS, MusicPresetId, MusicSourceType } from '../utils/audioPlayer';
import { clearUploadedAudioFile, saveUploadedAudioFile } from '../utils/audioStorage';
import {
  buildGuestInvitationUrl,
  getHeadingFontClass,
  normalizeInvitationData,
} from '../utils/storage';

interface AdminPageProps {
  data: InvitationData;
  wishes: RsvpWish[];
  onChangeData: (next: InvitationData) => void;
  onResetData: () => void;
  onDeleteWish: (id: string) => void;
  onResetWishes: () => void;
  onNavigateToInvitation: (guestName?: string) => void;
}

type AdminSection = 'overview' | 'theme' | 'features' | 'baby' | 'event' | 'extras' | 'guests' | 'rsvp';

const BUILTIN_ILLUSTRATIONS = [
  '/images/baby-girl-illustration.jpg',
  '/images/baby-boy-illustration.jpg',
  '/images/baby-sage-illustration.svg',
  '/images/baby-terracotta-illustration.svg',
];

function compressImageFile(file: File, maxDimension = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function isoToDatetimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '2027-01-10T09:00';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  data,
  wishes,
  onChangeData,
  onResetData,
  onDeleteWish,
  onResetWishes,
  onNavigateToInvitation,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !data.appearance.adminPin);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [guestBulkInput, setGuestBulkInput] = useState(
    'Bapak Ahmad Fauzi & Keluarga\nIbu Ratna Sari\nSahabat Kampus & Pasangan'
  );
  const [sessionInput, setSessionInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isTestingAudio, setIsTestingAudio] = useState<boolean>(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  const babyPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const currentTheme = THEME_PRESETS[data.appearance.themeId] ?? THEME_PRESETS.rose;

  useEffect(() => {
    return () => {
      if (ambientMusic.isPlaying) {
        ambientMusic.pause();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Gagal menyalin otomatis. Silakan salin manual.');
    }
  };

  const handleSelectTheme = (themeId: ThemeId) => {
    const preset = THEME_PRESETS[themeId];
    const isUsingBuiltinPhoto = BUILTIN_ILLUSTRATIONS.includes(data.baby.photoUrl);
    onChangeData({
      ...data,
      appearance: {
        ...data.appearance,
        themeId,
      },
      baby: {
        ...data.baby,
        photoUrl: isUsingBuiltinPhoto ? preset.defaultIllustration : data.baby.photoUrl,
      },
    });
    showToast(`Tema "${preset.name}" berhasil diterapkan.`);
  };

  const toggleFeature = (key: keyof FeatureToggles) => {
    onChangeData({
      ...data,
      features: {
        ...data.features,
        [key]: !data.features[key],
      },
    });
  };

  const applySimplePreset = () => {
    onChangeData({
      ...data,
      features: {
        showNameMeanings: false,
        showCountdown: true,
        showRundown: false,
        showMapEmbed: true,
        showQrLocation: true,
        showDoa: true,
        showGallery: false,
        showRsvp: true,
        enableOrnaments: false,
        enablePetals: false,
      },
    });
    showToast('Mode Simple & Ringkas diterapkan.');
  };

  const applyFullPreset = () => {
    onChangeData({
      ...data,
      features: {
        showNameMeanings: true,
        showCountdown: true,
        showRundown: true,
        showMapEmbed: true,
        showQrLocation: true,
        showDoa: true,
        showGallery: true,
        showRsvp: true,
        enableOrnaments: true,
        enablePetals: true,
      },
      gift: { ...data.gift, enabled: true },
    });
    showToast('Semua fitur undangan diaktifkan.');
  };

  const handleBabyPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      onChangeData({
        ...data,
        baby: { ...data.baby, photoUrl: compressed },
      });
      showToast('Foto bayi berhasil diunggah & disimpan.');
    } catch {
      showToast('Gagal memproses gambar. Coba pilih file JPG/PNG lain.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddGalleryPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    try {
      const added = await Promise.all(
        files.map(async (file, i) => ({
          id: `g-${Date.now()}-${i}`,
          imageUrl: await compressImageFile(file, 900),
          caption: `Momen Bahagia ${data.baby.nickname}`,
          dateLabel: 'Momen Baru',
        }))
      );
      onChangeData({
        ...data,
        features: { ...data.features, showGallery: true },
        gallery: [...data.gallery, ...added],
      });
      showToast(`${added.length} foto berhasil ditambahkan ke Galeri.`);
    } catch {
      showToast('Gagal memproses foto galeri.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    onChangeData({
      ...data,
      features: { ...data.features, showGallery: true },
      gallery: [
        ...data.gallery,
        {
          id: `g-${Date.now()}`,
          imageUrl: url,
          caption: `Momen Bahagia ${data.baby.nickname}`,
          dateLabel: 'Momen Baru',
        },
      ],
    });
    setGalleryUrlInput('');
    showToast('URL foto berhasil ditambahkan ke Galeri.');
  };

  const moveGalleryPhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.gallery.length) return;
    const next = [...data.gallery];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChangeData({ ...data, gallery: next });
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveUploadedAudioFile(file);
      const cleanName = saved.name.replace(/\.[^.]+$/, '');
      onChangeData({
        ...data,
        music: {
          ...data.music,
          enabled: true,
          sourceType: 'upload',
          title: cleanName || 'Musik Pilihan Keluarga',
          uploadedFileName: saved.name,
        },
      });
      showToast(`Audio "${saved.name}" berhasil diunggah!`);
    } catch {
      showToast('Gagal menyimpan file audio di browser.');
    } finally {
      e.target.value = '';
    }
  };

  const handleTestAudioToggle = async () => {
    ambientMusic.configure({
      sourceType: data.music.sourceType,
      presetId: data.music.presetId,
      customUrl: data.music.customAudioUrl || '',
    });
    const playing = await ambientMusic.toggle();
    setIsTestingAudio(playing);
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `konfigurasi-aqiqah-${data.baby.nickname.toLowerCase() || 'undangan'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('File konfigurasi JSON berhasil diunduh.');
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<InvitationData>;
        if (parsed && parsed.baby && parsed.event && parsed.parents) {
          onChangeData(normalizeInvitationData(parsed));
          showToast('Konfigurasi JSON berhasil dimuat!');
        } else {
          showToast('Format file JSON tidak valid.');
        }
      } catch {
        showToast('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportWishesCsv = () => {
    const headers = ['Nama Tamu', 'Hubungan', 'Status Kehadiran', 'Jumlah Tamu', 'Ucapan & Doa', 'Waktu'];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = wishes.map((w) =>
      [
        escapeCsv(w.name),
        escapeCsv(w.relation),
        escapeCsv(w.attendance),
        escapeCsv(w.guestCount),
        escapeCsv(w.message),
        escapeCsv(w.createdAt),
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rsvp-aqiqah-${data.baby.nickname.toLowerCase() || 'tamu'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Data RSVP berhasil diekspor ke CSV.');
  };

  const statsHadir = wishes.filter((w) => w.attendance === 'hadir');
  const totalTamuHadir = statsHadir.reduce((sum, w) => sum + w.guestCount, 0);
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(data.event.dateISO).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );

  // Count active pages in the full-screen swipe deck
  const activeSectionCount =
    2 +
    (data.features.showDoa ? 1 : 0) +
    (data.features.showGallery && data.gallery.length > 0 ? 1 : 0) +
    (data.features.showRsvp ? 1 : 0) +
    1; // Gift+Closing or Closing page

  const guestList = guestBulkInput
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const buildWaShareLink = (guestName: string, inviteUrl: string) => {
    const filled = data.shareTemplate.whatsappMessage
      .replace(/\[NAMA_TAMU\]/g, guestName)
      .replace(/\[NAMA_BAYI\]/g, data.baby.fullName)
      .replace(/\[TANGGAL_ACARA\]/g, data.event.dateDisplay)
      .replace(/\[WAKTU_ACARA\]/g, data.event.timeDisplay)
      .replace(/\[LOKASI_ACARA\]/g, `${data.event.venueName}, ${data.event.address}`)
      .replace(/\[LINK_UNDANGAN\]/g, inviteUrl)
      .replace(/\[NAMA_ORTU\]/g, `Bapak ${data.parents.fatherName} & Ibu ${data.parents.motherName}`);

    return `https://wa.me/?text=${encodeURIComponent(filled)}`;
  };

  const adminUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';
  const publicUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/` : '/';

  if (!isUnlocked && data.appearance.adminPin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-7 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-t-blush text-t-primary-dark mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-semibold text-slate-900">
              Halaman Admin Terkunci
            </h1>
            <p className="text-xs text-slate-500">
              Masukkan PIN pemilik acara untuk mengelola undangan Aqiqah.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput === data.appearance.adminPin) {
                setIsUnlocked(true);
                setPinError(false);
              } else {
                setPinError(true);
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              inputMode="numeric"
              placeholder="Masukkan PIN Admin"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError(false);
              }}
              className="w-full text-center tracking-[0.3em] font-mono rounded-xl border border-slate-200 px-4 py-3 text-base focus:outline-none focus:border-t-primary"
            />
            {pinError && (
              <p className="text-xs text-rose-600 font-medium">PIN tidak sesuai. Coba lagi.</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-t-primary to-t-primary-dark text-white text-sm font-semibold cursor-pointer"
            >
              Masuk Admin
            </button>
          </form>
          <button
            type="button"
            onClick={() => onNavigateToInvitation()}
            className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
          >
            Kembali ke Undangan Tamu
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminSection; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Ringkasan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'theme', label: 'Tema & Transisi', icon: <Palette className="w-4 h-4" /> },
    { id: 'features', label: 'Fitur On / Off', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'baby', label: 'Bayi & Ortu', icon: <Baby className="w-4 h-4" /> },
    { id: 'event', label: 'Acara & Lokasi', icon: <Calendar className="w-4 h-4" /> },
    { id: 'extras', label: 'Musik, Galeri & Kado', icon: <Music2 className="w-4 h-4" /> },
    { id: 'guests', label: 'Sebar & Link Tamu', icon: <Link2 className="w-4 h-4" /> },
    { id: 'rsvp', label: 'RSVP & Keamanan', icon: <MessageSquareHeart className="w-4 h-4" /> },
  ];

  const renderLiveMiniCover = () => (
    <div
      data-theme={data.appearance.themeId}
      className="rounded-3xl bg-mood-0 border border-t-border p-5 sm:p-6 text-center space-y-4 relative overflow-hidden shadow-sm"
    >
      <div className="editorial-sheet rounded-2xl p-5 relative z-10 space-y-3">
        <p className="font-arabic text-lg text-t-accent-dark" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-t-blush border border-t-accent/45 text-[10px] uppercase tracking-[0.2em] font-bold text-t-primary-dark">
            {/aqiqah/i.test(data.event.title)
              ? `Undangan ${data.event.title}`
              : `Undangan Aqiqah — ${data.event.title}`}
          </span>
        </div>
        <p className="text-[11px] font-medium text-t-ink-muted">{data.event.subtitle}</p>
        <div>
          <p
            className={`${getHeadingFontClass(
              data.appearance.headingStyle,
              'cover'
            )} foil-text leading-none text-4xl! pt-0.5 pb-0.5`}
          >
            {data.baby.nickname || 'Nama Bayi'}
          </p>
          <p className="font-serif text-base font-semibold text-t-ink mt-1">
            {data.baby.fullName || 'Nama Lengkap Bayi'}
          </p>
        </div>
        <div className="hairline-divider max-w-[160px] mx-auto" />
        <div className="py-1 space-y-0.5">
          <p className="text-[10px] uppercase tracking-widest text-t-ink-subtle">Kepada Yth.</p>
          <p className="font-serif text-base font-semibold text-t-ink">Bapak Ahmad &amp; Keluarga</p>
          <p className="text-[11px] text-t-ink-muted">{data.event.dateDisplay}</p>
        </div>
        <span className="gloss-button inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold">
          Ketuk Segel Untuk Membuka
        </span>
      </div>
    </div>
  );

  const featureToggleRows: Array<{
    key: keyof FeatureToggles;
    title: string;
    desc: string;
  }> = [
    {
      key: 'showNameMeanings',
      title: 'Arti Kata Nama Interaktif',
      desc: 'Tamu dapat mengetuk tiap kata nama bayi untuk melihat makna Arab & artinya.',
    },
    {
      key: 'showCountdown',
      title: 'Hitung Mundur & Simpan Kalender',
      desc: 'Menampilkan timer mundur real-time beserta tombol Google Calendar & .ics.',
    },
    {
      key: 'showMapEmbed',
      title: 'Peta Google Maps Tersemat',
      desc: 'Menampilkan iframe peta lokasi langsung (tombol Google Maps tetap ada jika OFF).',
    },
    {
      key: 'showQrLocation',
      title: 'QR Code Lokasi Google Maps',
      desc: 'Menampilkan QR Code lokasi yang dapat dipindai kamera ponsel tamu.',
    },
    {
      key: 'showRundown',
      title: 'Susunan Acara (Rundown)',
      desc: 'Menampilkan jadwal sesi acara dari pembukaan hingga ramah tamah.',
    },
    {
      key: 'showDoa',
      title: 'Doa Keberkahan & Tombol Aamiin',
      desc: 'Menampilkan bacaan doa Aqiqah (Arab, Latin, Arti) serta penghitung Aamiin.',
    },
    {
      key: 'showGallery',
      title: 'Galeri Foto Momen',
      desc: 'Menampilkan halaman khusus galeri foto/ilustrasi bayi dengan fitur zoom layar penuh.',
    },
    {
      key: 'showRsvp',
      title: 'Formulir RSVP & Dinding Ucapan',
      desc: 'Tamu dapat mengonfirmasi kehadiran dan menuliskan doa restu.',
    },
    {
      key: 'enableOrnaments',
      title: 'Bingkai Emas & Aksen Permata',
      desc: 'Menampilkan garis bingkai emas ganda dan permata dekoratif di tiap halaman.',
    },
    {
      key: 'enablePetals',
      title: 'Animasi Kelopak Jatuh',
      desc: 'Menampilkan efek kelopak melayang halus di latar belakang.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl text-white flex items-center justify-center shadow-xs"
              style={{
                background: `linear-gradient(135deg, ${currentTheme.swatches.primary}, ${currentTheme.swatches.primaryDark})`,
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 leading-none">
                  Admin Undangan Aqiqah
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                  <Check className="w-3 h-3" /> Tersimpan Otomatis
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Tema: <strong>{currentTheme.name}</strong> • <strong>{activeSectionCount} Bagian</strong> aktif
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportConfig}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Impor JSON</span>
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportConfig}
            />
            <button
              type="button"
              onClick={() => onNavigateToInvitation()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer"
              style={{
                background: `linear-gradient(90deg, ${currentTheme.swatches.primary}, ${currentTheme.swatches.primaryDark})`,
              }}
            >
              <Eye className="w-4 h-4" />
              Lihat Undangan
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Horizontal Tab Strip */}
        <div className="lg:hidden mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notice */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-sm flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-white rounded-2xl border border-slate-200 p-3 space-y-1 shadow-2xs">
          <p className="px-3 pt-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Menu Pengelola Acara
          </p>
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer text-left ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-100 px-2 pb-1">
            <button
              type="button"
              onClick={() => {
                onResetData();
                showToast('Data dikembalikan ke template awal.');
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Template Awal
            </button>
          </div>
        </aside>

        {/* Active Admin Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {/* SECTION: RINGKASAN */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Tema Aktif</p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: currentTheme.swatches.primary }}
                    />
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {currentTheme.name.split('&')[0].trim()}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Hitung Mundur</p>
                  <p className="font-serif text-2xl font-bold text-slate-900">
                    {daysLeft}{' '}
                    <span className="text-xs font-sans font-normal text-slate-500">hari lagi</span>
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Tamu Hadir</p>
                  <p className="font-serif text-2xl font-bold text-emerald-700">
                    {totalTamuHadir}{' '}
                    <span className="text-xs font-sans font-normal text-slate-500">orang</span>
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Ucapan Masuk</p>
                  <p className="font-serif text-2xl font-bold text-slate-900">{wishes.length}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                    <h2 className="font-serif text-2xl font-semibold text-slate-900">
                      Kelola Undangan Dengan Mudah
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Atur fitur On/Off di menu <strong>Fitur On / Off</strong> agar tampilannya
                      sesimple yang Anda inginkan, pilih tema dan efek transisi halaman, ubah musik
                      latar, lalu sebar tautan tamu.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveSection('features')}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 text-left space-y-1 transition cursor-pointer"
                      >
                        <SlidersHorizontal className="w-5 h-5 text-slate-800" />
                        <p className="font-semibold text-sm text-slate-900">Pengaturan Fitur On/Off</p>
                        <p className="text-xs text-slate-500">Matikan elemen yang tidak perlu</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveSection('theme')}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 text-left space-y-1 transition cursor-pointer"
                      >
                        <Palette className="w-5 h-5 text-slate-800" />
                        <p className="font-semibold text-sm text-slate-900">Tema &amp; Efek Transisi</p>
                        <p className="text-xs text-slate-500">
                          {THEME_LIST.length} tema + 5 animasi perpindahan
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveSection('extras')}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 text-left space-y-1 transition cursor-pointer"
                      >
                        <Music2 className="w-5 h-5 text-slate-800" />
                        <p className="font-semibold text-sm text-slate-900">Ubah Musik Latar</p>
                        <p className="text-xs text-slate-500">4 melodi bawaan atau unggah MP3</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveSection('guests')}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 text-left space-y-1 transition cursor-pointer"
                      >
                        <Link2 className="w-5 h-5 text-slate-800" />
                        <p className="font-semibold text-sm text-slate-900">Buat Link Tamu</p>
                        <p className="text-xs text-slate-500">Kirim undangan personal via WA</p>
                      </button>
                    </div>
                  </div>

                  {/* Direct URLs */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">Tautan Halaman</h3>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-500">
                            Halaman Undangan Tamu
                          </p>
                          <p className="text-xs font-mono text-slate-800 truncate">{publicUrl}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(publicUrl, 'pub-url')}
                          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {copiedId === 'pub-url' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          Salin
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-500">
                            Halaman Admin Pemilik Acara
                          </p>
                          <p className="text-xs font-mono text-slate-800 truncate">{adminUrl}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(adminUrl, 'adm-url')}
                          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium cursor-pointer"
                        >
                          {copiedId === 'adm-url' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          Salin
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Pratinjau Kartu Sampul</h3>
                    <button
                      type="button"
                      onClick={() => onNavigateToInvitation('Bapak Ahmad & Keluarga')}
                      className="text-xs font-semibold text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 cursor-pointer"
                    >
                      Buka Fullscreen <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                  {renderLiveMiniCover()}
                </div>
              </div>
            </div>
          )}

          {/* SECTION: FITUR ON / OFF */}
          {activeSection === 'features' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-slate-900">
                    Pengaturan Fitur Undangan (On / Off)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Sesuaikan bagian mana saja yang ingin ditampilkan agar undangan sesimple
                    kebutuhan Anda. Total bagian aktif saat ini:{' '}
                    <strong>{activeSectionCount} bagian</strong>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={applySimplePreset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Preset Ultra Simple
                  </button>
                  <button
                    type="button"
                    onClick={applyFullPreset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Aktifkan Semua
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {featureToggleRows.map((row) => {
                  const enabled = data.features[row.key];
                  return (
                    <button
                      key={row.key}
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => toggleFeature(row.key)}
                      className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition cursor-pointer ${
                        enabled
                          ? 'bg-slate-50/90 border-slate-300'
                          : 'bg-white border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-slate-900">{row.title}</p>
                        <p className="text-xs text-slate-500 leading-relaxed">{row.desc}</p>
                      </div>
                      <span
                        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${
                          enabled ? 'bg-slate-900' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform mt-1 ${
                            enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}

                {/* Amplop Digital toggle synced with gift.enabled */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={data.gift.enabled}
                  onClick={() =>
                    onChangeData({
                      ...data,
                      gift: { ...data.gift, enabled: !data.gift.enabled },
                    })
                  }
                  className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition cursor-pointer ${
                    data.gift.enabled
                      ? 'bg-slate-50/90 border-slate-300'
                      : 'bg-white border-slate-200 opacity-75'
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900">Amplop Digital &amp; Kado</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Menampilkan tombol tanda kasih rekening bank, e-wallet &amp; alamat kirim kado.
                    </p>
                  </div>
                  <span
                    className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${
                      data.gift.enabled ? 'bg-slate-900' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform mt-1 ${
                        data.gift.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </span>
                </button>

                {/* Musik toggle synced with music.enabled */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={data.music.enabled}
                  onClick={() =>
                    onChangeData({
                      ...data,
                      music: { ...data.music, enabled: !data.music.enabled },
                    })
                  }
                  className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-2xl border transition cursor-pointer ${
                    data.music.enabled
                      ? 'bg-slate-50/90 border-slate-300'
                      : 'bg-white border-slate-200 opacity-75'
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900">Musik Latar Undangan</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Memutar musik secara otomatis saat tombol Buka Undangan diklik.
                    </p>
                  </div>
                  <span
                    className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${
                      data.music.enabled ? 'bg-slate-900' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform mt-1 ${
                        data.music.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* SECTION: TEMA & TRANSISI */}
          {activeSection === 'theme' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-slate-900">
                      Pilih Tema Warna Undangan
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Klik salah satu tema di bawah untuk langsung mengubah suasana warna undangan.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {THEME_LIST.map((theme) => {
                      const active = data.appearance.themeId === theme.id;
                      const isDarkTheme = theme.id !== 'ivory';
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => handleSelectTheme(theme.id)}
                          className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer relative overflow-hidden ${
                            active
                              ? 'border-slate-900 shadow-md ring-2 ring-slate-900/20'
                              : isDarkTheme
                                ? 'border-white/15 hover:border-white/35'
                                : 'border-slate-200 hover:border-slate-300'
                          }`}
                          style={{ backgroundColor: theme.swatches.bg }}
                        >
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <span
                              className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                              style={{
                                backgroundColor: theme.swatches.blush,
                                color: theme.swatches.primaryDark,
                              }}
                            >
                              {theme.recommendedFor}
                            </span>
                            {active && (
                              <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-xs">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 mb-3">
                            <img
                              src={theme.defaultIllustration}
                              alt={theme.name}
                              className="w-12 h-15 rounded-t-full rounded-b-lg object-cover border border-black/10 bg-white shrink-0"
                            />
                            <div>
                              <h3
                                className={`font-serif text-lg font-bold leading-tight ${
                                  isDarkTheme ? 'text-[#FBF3E6]' : 'text-slate-900'
                                }`}
                              >
                                {theme.name}
                              </h3>
                              <p
                                className={`text-[11px] mt-1 leading-snug ${
                                  isDarkTheme ? 'text-[#DBCAB2]' : 'text-slate-600'
                                }`}
                              >
                                {theme.tagline}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`flex items-center gap-1.5 pt-2 border-t ${
                              isDarkTheme ? 'border-white/15' : 'border-black/5'
                            }`}
                          >
                            {Object.values(theme.swatches).map((hex, i) => (
                              <span
                                key={i}
                                className={`w-5 h-5 rounded-full border ${
                                  isDarkTheme ? 'border-white/25' : 'border-black/10'
                                }`}
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Efek Transisi Pergantian Halaman */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-slate-900">
                      Efek Transisi Ganti Halaman Saat Digeser
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Animasi masuk &amp; keluar layar penuh ketika tamu menggeser (swipe) atau
                      menggulir ke halaman berikutnya.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        {
                          id: 'book-turn',
                          name: '3D Paper Roll Peel (Rekomendasi • Seperti Video)',
                          desc: 'Lembaran halaman lama tidak hilang lebih dulu melainkan tergulung miring 3D dari kanan ke kiri, memperlihatkan halaman berikutnya secara perlahan.',
                        },
                        {
                          id: 'depth-blur',
                          name: 'Luxury Depth Blur',
                          desc: 'Halaman lama memudar menjauh, halaman baru muncul tajam dari blur.',
                        },
                        {
                          id: 'editorial-slide',
                          name: 'Editorial Full Slide',
                          desc: 'Halaman bergeser penuh layar dengan efek skala parallax yang mulus.',
                        },
                        {
                          id: 'luxury-fade',
                          name: 'Silk Fade Zoom',
                          desc: 'Larut tenang antarhalaman dengan transisi zoom mikro yang elegan.',
                        },
                        {
                          id: 'vertical-curtain',
                          name: 'Curtain Rise',
                          desc: 'Efek tirai layar penuh yang terbuka ke atas secara sinematik.',
                        },
                      ] as Array<{ id: PageTransitionStyle; name: string; desc: string }>
                    ).map((tr) => {
                      const active = data.appearance.transitionStyle === tr.id;
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            onChangeData({
                              ...data,
                              appearance: { ...data.appearance, transitionStyle: tr.id },
                            });
                            showToast(`Efek transisi "${tr.name}" dipilih.`);
                          }}
                          className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <p className="text-xs font-bold text-slate-900">{tr.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{tr.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Gaya Tipografi & Footer Admin Link */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                  <h3 className="font-serif text-xl font-semibold text-slate-900">
                    Gaya Huruf Nama Bayi &amp; Opsi Footer
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        {
                          id: 'script',
                          label: 'Script Klasik',
                          sample: data.baby.nickname || 'Aisyah',
                          cls: 'font-script text-3xl',
                        },
                        {
                          id: 'serif',
                          label: 'Editorial Serif',
                          sample: data.baby.nickname || 'Aisyah',
                          cls: 'font-serif italic font-semibold text-2xl',
                        },
                        {
                          id: 'modern',
                          label: 'Modern Clean',
                          sample: data.baby.nickname || 'Aisyah',
                          cls: 'font-sans font-bold text-xl',
                        },
                      ] as Array<{
                        id: HeadingFontStyle;
                        label: string;
                        sample: string;
                        cls: string;
                      }>
                    ).map((opt) => {
                      const active = data.appearance.headingStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onChangeData({
                              ...data,
                              appearance: { ...data.appearance, headingStyle: opt.id },
                            })
                          }
                          className={`p-3.5 rounded-xl border-2 text-center transition cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <p
                            className={`${opt.cls} leading-tight rounded-lg py-1.5 px-2`}
                            style={{
                              backgroundColor: currentTheme.swatches.bg,
                              color:
                                data.appearance.themeId === 'ivory'
                                  ? currentTheme.swatches.primaryDark
                                  : currentTheme.swatches.accent,
                            }}
                          >
                            {opt.sample}
                          </p>
                          <p className="text-xs font-medium text-slate-600 mt-1.5">{opt.label}</p>
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Tampilkan Tautan “Halaman Admin” di Penutup Tamu
                      </p>
                      <p className="text-xs text-slate-500">
                        Matikan sebelum menyebar undangan agar tamu tidak melihat tombol Admin
                        (akses pemilik lewat /admin)
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={data.appearance.showFooterAdminLink}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          appearance: {
                            ...data.appearance,
                            showFooterAdminLink: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-slate-900"
                    />
                  </label>
                </div>
              </div>

              <div className="xl:col-span-5 sticky top-24 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Pratinjau ({currentTheme.name})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigateToInvitation()}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Uji Transisi Penuh <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
                {renderLiveMiniCover()}
              </div>
            </div>
          )}

          {/* SECTION: BAYI & ORTU */}
          {activeSection === 'baby' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                <h2 className="font-serif text-2xl font-semibold text-slate-900 flex items-center gap-2">
                  <Baby className="w-5 h-5 text-slate-700" />
                  Biodata Buah Hati
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nama Panggilan (Sampul Utama)
                    </label>
                    <input
                      type="text"
                      value={data.baby.nickname}
                      onChange={(e) =>
                        onChangeData({ ...data, baby: { ...data.baby, nickname: e.target.value } })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Anak Ke- / Keterangan
                    </label>
                    <input
                      type="text"
                      value={data.baby.childOrder}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          baby: { ...data.baby, childOrder: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {['Putri Pertama', 'Putra Pertama', 'Putri Kedua', 'Putra Kedua'].map(
                        (chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() =>
                              onChangeData({ ...data, baby: { ...data.baby, childOrder: chip } })
                            }
                            className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            {chip}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nama Lengkap Bayi
                    </label>
                    <input
                      type="text"
                      value={data.baby.fullName}
                      onChange={(e) =>
                        onChangeData({ ...data, baby: { ...data.baby, fullName: e.target.value } })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {/* Arti Nama */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Arti Setiap Kata Nama</h3>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData({
                          ...data,
                          baby: {
                            ...data.baby,
                            nameMeanings: [
                              ...data.baby.nameMeanings,
                              { word: 'Kata Baru', arabic: '', meaning: 'Makna kebaikan...' },
                            ],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Kata
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {data.baby.nameMeanings.map((item, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <input
                          type="text"
                          placeholder="Kata"
                          value={item.word}
                          onChange={(e) => {
                            const next = [...data.baby.nameMeanings];
                            next[idx] = { ...next[idx], word: e.target.value };
                            onChangeData({ ...data, baby: { ...data.baby, nameMeanings: next } });
                          }}
                          className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Arab"
                          value={item.arabic || ''}
                          onChange={(e) => {
                            const next = [...data.baby.nameMeanings];
                            next[idx] = { ...next[idx], arabic: e.target.value };
                            onChangeData({ ...data, baby: { ...data.baby, nameMeanings: next } });
                          }}
                          className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-arabic"
                        />
                        <input
                          type="text"
                          placeholder="Arti nama"
                          value={item.meaning}
                          onChange={(e) => {
                            const next = [...data.baby.nameMeanings];
                            next[idx] = { ...next[idx], meaning: e.target.value };
                            onChangeData({ ...data, baby: { ...data.baby, nameMeanings: next } });
                          }}
                          className="sm:col-span-5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = data.baby.nameMeanings.filter((_, i) => i !== idx);
                            onChangeData({ ...data, baby: { ...data.baby, nameMeanings: next } });
                          }}
                          className="sm:col-span-1 flex items-center justify-center text-rose-500 hover:bg-rose-50 rounded-lg p-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="xl:col-span-5 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-slate-900">
                    Foto / Ilustrasi Utama
                  </h2>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-32 rounded-t-full rounded-b-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                      <img
                        src={data.baby.photoUrl}
                        alt={data.baby.fullName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-2.5 flex-1">
                      <button
                        type="button"
                        onClick={() => babyPhotoInputRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        <ImagePlus className="w-4 h-4" />
                        Unggah Foto Bayi Sendiri
                      </button>
                      <input
                        ref={babyPhotoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleBabyPhotoUpload}
                      />
                      <p className="text-[11px] text-slate-500">Atau pilih ilustrasi bawaan:</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {BUILTIN_ILLUSTRATIONS.map((url, idx) => (
                          <button
                            key={url}
                            type="button"
                            onClick={() =>
                              onChangeData({ ...data, baby: { ...data.baby, photoUrl: url } })
                            }
                            className={`aspect-[3/4] rounded-lg overflow-hidden border-2 cursor-pointer ${
                              data.baby.photoUrl === url
                                ? 'border-slate-900'
                                : 'border-slate-200 opacity-80 hover:opacity-100'
                            }`}
                            title={`Ilustrasi ${idx + 1}`}
                          >
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-slate-900 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-500" />
                    Data Orang Tua
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nama Ayah
                    </label>
                    <input
                      type="text"
                      value={data.parents.fatherName}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          parents: { ...data.parents, fatherName: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nama Ibu
                    </label>
                    <input
                      type="text"
                      value={data.parents.motherName}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          parents: { ...data.parents, motherName: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Kalimat Pembuka Orang Tua
                    </label>
                    <textarea
                      rows={3}
                      value={data.parents.familyNote}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          parents: { ...data.parents, familyNote: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* SECTION: ACARA & LOKASI */}
          {activeSection === 'event' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-slate-900">
                  Waktu &amp; Lokasi Acara
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Judul Acara
                    </label>
                    <input
                      type="text"
                      value={data.event.title}
                      onChange={(e) =>
                        onChangeData({ ...data, event: { ...data.event, title: e.target.value } })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Subjudul Acara
                    </label>
                    <input
                      type="text"
                      value={data.event.subtitle}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, subtitle: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tanggal &amp; Jam Mulai
                    </label>
                    <input
                      type="datetime-local"
                      value={isoToDatetimeLocal(data.event.dateISO)}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        const parsed = new Date(val);
                        if (!Number.isNaN(parsed.getTime())) {
                          const formatted = parsed.toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          });
                          onChangeData({
                            ...data,
                            event: {
                              ...data.event,
                              dateISO: parsed.toISOString(),
                              dateDisplay: formatted.charAt(0).toUpperCase() + formatted.slice(1),
                            },
                          });
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Jam Selesai
                    </label>
                    <input
                      type="text"
                      value={data.event.endTimeLabel}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, endTimeLabel: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Teks Tanggal Masehi
                    </label>
                    <input
                      type="text"
                      value={data.event.dateDisplay}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, dateDisplay: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Teks Tanggal Hijriah
                    </label>
                    <input
                      type="text"
                      value={data.event.hijriDateDisplay}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, hijriDateDisplay: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Teks Jam Acara
                    </label>
                    <input
                      type="text"
                      value={data.event.timeDisplay}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, timeDisplay: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nama Tempat / Kediaman
                    </label>
                    <input
                      type="text"
                      value={data.event.venueName}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, venueName: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Alamat Lengkap
                    </label>
                    <input
                      type="text"
                      value={data.event.address}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, address: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Kota / Kode Pos
                    </label>
                    <input
                      type="text"
                      value={data.event.city}
                      onChange={(e) =>
                        onChangeData({ ...data, event: { ...data.event, city: e.target.value } })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Dress Code
                    </label>
                    <input
                      type="text"
                      value={data.event.dressCode}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, dressCode: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Tautan Google Maps
                    </label>
                    <input
                      type="url"
                      value={data.event.mapsUrl}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, mapsUrl: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Kata Kunci Embed Peta
                    </label>
                    <input
                      type="text"
                      value={data.event.mapsEmbedQuery}
                      onChange={(e) =>
                        onChangeData({
                          ...data,
                          event: { ...data.event, mapsEmbedQuery: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              </section>

              <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-slate-900">
                    Susunan Acara (Rundown)
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData({
                        ...data,
                        event: {
                          ...data.event,
                          rundown: [
                            ...data.event.rundown,
                            {
                              id: `r-${Date.now()}`,
                              time: '12.00 – 13.00',
                              title: 'Sesi Baru',
                              description: 'Deskripsi singkat sesi acara...',
                            },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Sesi
                  </button>
                </div>
                <div className="space-y-3">
                  {data.event.rundown.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.time}
                          onChange={(e) => {
                            const next = [...data.event.rundown];
                            next[idx] = { ...next[idx], time: e.target.value };
                            onChangeData({ ...data, event: { ...data.event, rundown: next } });
                          }}
                          className="w-32 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...data.event.rundown];
                            next[idx] = { ...next[idx], title: e.target.value };
                            onChangeData({ ...data, event: { ...data.event, rundown: next } });
                          }}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = data.event.rundown.filter((r) => r.id !== item.id);
                            onChangeData({ ...data, event: { ...data.event, rundown: next } });
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => {
                          const next = [...data.event.rundown];
                          next[idx] = { ...next[idx], description: e.target.value };
                          onChangeData({ ...data, event: { ...data.event, rundown: next } });
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* SECTION: MUSIK, GALERI & KADO */}
          {activeSection === 'extras' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Musik Latar Lengkap (Bisa Diubah-ubah!) */}
              <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-slate-900 flex items-center gap-2">
                      <Music2 className="w-5 h-5 text-slate-700" />
                      Pengaturan Musik Latar
                    </h2>
                    <p className="text-xs text-slate-500">
                      Pilih melodi bawaan, unggah file MP3 sendiri, atau masukkan URL audio.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestAudioToggle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    {isTestingAudio ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Jeda Preview
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Coba Putar
                      </>
                    )}
                  </button>
                </div>

                {/* Source Mode Switcher */}
                <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100">
                  {(
                    [
                      { id: 'preset', label: 'Melodi Bawaan' },
                      { id: 'upload', label: 'Unggah MP3' },
                      { id: 'url', label: 'Link URL' },
                    ] as Array<{ id: MusicSourceType; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        onChangeData({
                          ...data,
                          music: { ...data.music, sourceType: mode.id },
                        })
                      }
                      className={`py-2 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        data.music.sourceType === mode.id
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {/* Source 1: 4 Built-in Melodies */}
                {data.music.sourceType === 'preset' && (
                  <div className="space-y-2.5">
                    {MUSIC_PRESETS.map((preset) => {
                      const active = data.music.presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            onChangeData({
                              ...data,
                              music: {
                                ...data.music,
                                enabled: true,
                                sourceType: 'preset',
                                presetId: preset.id as MusicPresetId,
                                title: preset.title,
                              },
                            });
                            showToast(`Musik diganti ke "${preset.title}".`);
                          }}
                          className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{preset.title}</p>
                            <p className="text-xs text-slate-500">{preset.subtitle}</p>
                          </div>
                          {active && (
                            <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Source 2: Upload Audio File (MP3/M4A/WAV) */}
                {data.music.sourceType === 'upload' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-3 text-center">
                    <FileAudio className="w-8 h-8 text-slate-500 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {data.music.uploadedFileName
                          ? `File Terpasang: ${data.music.uploadedFileName}`
                          : 'Belum ada file MP3 diunggah'}
                      </p>
                      <p className="text-xs text-slate-500">
                        Mendukung format MP3, M4A, WAV, atau OGG (disimpan di browser perangkat ini).
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => audioFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Pilih File Audio
                      </button>
                      <input
                        ref={audioFileInputRef}
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={handleAudioUpload}
                      />
                      {data.music.uploadedFileName && (
                        <button
                          type="button"
                          onClick={async () => {
                            await clearUploadedAudioFile();
                            onChangeData({
                              ...data,
                              music: {
                                ...data.music,
                                sourceType: 'preset',
                                uploadedFileName: '',
                                title: MUSIC_PRESETS[0].title,
                              },
                            });
                            showToast('File audio unggahan dihapus.');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Source 3: Custom URL */}
                {data.music.sourceType === 'url' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        URL File Audio (.mp3 / .ogg)
                      </label>
                      <input
                        type="url"
                        placeholder="https://contoh.com/lagu-aqiqah.mp3"
                        value={data.music.customAudioUrl}
                        onChange={(e) =>
                          onChangeData({
                            ...data,
                            music: { ...data.music, customAudioUrl: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Judul Musik Ditampilkan
                  </label>
                  <input
                    type="text"
                    value={data.music.title}
                    onChange={(e) =>
                      onChangeData({ ...data, music: { ...data.music, title: e.target.value } })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
              </section>

              {/* Galeri & Amplop Digital */}
              <section className="xl:col-span-6 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 flex items-center gap-2">
                      <Gift className="w-5 h-5 text-slate-700" />
                      Amplop Digital &amp; Kado
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData({
                          ...data,
                          gift: {
                            ...data.gift,
                            accounts: [
                              ...data.gift.accounts,
                              {
                                id: `acc-${Date.now()}`,
                                bankName: 'Bank Mandiri',
                                accountNumber: '123000998877',
                                accountHolder: data.parents.motherName,
                                type: 'bank',
                              },
                            ],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Rekening
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.gift.accounts.map((acc, idx) => (
                      <div
                        key={acc.id}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <select
                          value={acc.type}
                          onChange={(e) => {
                            const next = [...data.gift.accounts];
                            next[idx] = {
                              ...next[idx],
                              type: e.target.value as 'bank' | 'ewallet',
                            };
                            onChangeData({ ...data, gift: { ...data.gift, accounts: next } });
                          }}
                          className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="bank">Bank</option>
                          <option value="ewallet">Wallet</option>
                        </select>
                        <input
                          type="text"
                          value={acc.bankName}
                          onChange={(e) => {
                            const next = [...data.gift.accounts];
                            next[idx] = { ...next[idx], bankName: e.target.value };
                            onChangeData({ ...data, gift: { ...data.gift, accounts: next } });
                          }}
                          className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={acc.accountNumber}
                          onChange={(e) => {
                            const next = [...data.gift.accounts];
                            next[idx] = { ...next[idx], accountNumber: e.target.value };
                            onChangeData({ ...data, gift: { ...data.gift, accounts: next } });
                          }}
                          className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={acc.accountHolder}
                          onChange={(e) => {
                            const next = [...data.gift.accounts];
                            next[idx] = { ...next[idx], accountHolder: e.target.value };
                            onChangeData({ ...data, gift: { ...data.gift, accounts: next } });
                          }}
                          className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = data.gift.accounts.filter((a) => a.id !== acc.id);
                            onChangeData({ ...data, gift: { ...data.gift, accounts: next } });
                          }}
                          className="sm:col-span-1 flex items-center justify-center text-rose-500 hover:bg-rose-50 rounded-lg p-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Alamat Pengiriman Kado Fisik
                      </label>
                      <textarea
                        rows={2}
                        value={data.gift.shippingAddress}
                        onChange={(e) =>
                          onChangeData({
                            ...data,
                            gift: { ...data.gift, shippingAddress: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Penerima Kado
                      </label>
                      <input
                        type="text"
                        value={data.gift.shippingRecipient}
                        onChange={(e) =>
                          onChangeData({
                            ...data,
                            gift: { ...data.gift, shippingRecipient: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        No. WA Konfirmasi (628...)
                      </label>
                      <input
                        type="text"
                        value={data.gift.whatsappConfirmNumber}
                        onChange={(e) =>
                          onChangeData({
                            ...data,
                            gift: { ...data.gift, whatsappConfirmNumber: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Galeri Manager */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-slate-900">
                        Galeri Foto ({data.gallery.length})
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        Tampil sebagai halaman khusus Galeri Momen di undangan.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Upload Foto
                    </button>
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleAddGalleryPhoto}
                    />
                  </div>

                  {!data.features.showGallery && (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                      <span>Halaman Galeri Foto saat ini sedang disembunyikan.</span>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData({
                            ...data,
                            features: { ...data.features, showGallery: true },
                          })
                        }
                        className="font-semibold underline cursor-pointer shrink-0"
                      >
                        Aktifkan
                      </button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Atau tempel URL gambar (https://...)..."
                      value={galleryUrlInput}
                      onChange={(e) => setGalleryUrlInput(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddGalleryUrl}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      Tambah URL
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {data.gallery.map((gItem, idx) => (
                      <div
                        key={gItem.id}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <img
                          src={gItem.imageUrl}
                          alt={gItem.caption}
                          className="w-12 h-12 rounded-lg object-cover shrink-0 bg-white border border-slate-200"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            type="text"
                            placeholder="Keterangan foto"
                            value={gItem.caption}
                            onChange={(e) => {
                              const next = [...data.gallery];
                              next[idx] = { ...next[idx], caption: e.target.value };
                              onChangeData({ ...data, gallery: next });
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Label tanggal"
                            value={gItem.dateLabel || ''}
                            onChange={(e) => {
                              const next = [...data.gallery];
                              next[idx] = { ...next[idx], dateLabel: e.target.value };
                              onChangeData({ ...data, gallery: next });
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                          />
                        </div>
                        <div className="flex flex-col gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveGalleryPhoto(idx, -1)}
                            className="p-1 text-slate-500 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                            title="Geser ke atas"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === data.gallery.length - 1}
                            onClick={() => moveGalleryPhoto(idx, 1)}
                            className="p-1 text-slate-500 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                            title="Geser ke bawah"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeData({
                              ...data,
                              gallery: data.gallery.filter((x) => x.id !== gItem.id),
                            })
                          }
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Hapus foto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* SECTION: GENERATOR TAMU */}
          {activeSection === 'guests' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <section className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-slate-700" />
                  Generator Link Tamu (?to=...)
                </h2>
                <p className="text-xs text-slate-500">
                  Masukkan daftar nama tamu (1 baris per tamu) untuk membuat tautan undangan khusus
                  beserta tombol kirim langsung via WhatsApp.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Daftar Nama Tamu
                  </label>
                  <textarea
                    rows={6}
                    value={guestBulkInput}
                    onChange={(e) => setGuestBulkInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Label Sesi (Opsional)
                  </label>
                  <input
                    type="text"
                    value={sessionInput}
                    onChange={(e) => setSessionInput(e.target.value)}
                    placeholder="Kosongkan jika sama untuk semua tamu"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Template Pesan WhatsApp
                  </label>
                  <textarea
                    rows={7}
                    value={data.shareTemplate.whatsappMessage}
                    onChange={(e) =>
                      onChangeData({
                        ...data,
                        shareTemplate: { whatsappMessage: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono leading-relaxed"
                  />
                </div>
              </section>

              <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-slate-900">
                  Tautan Siap Sebar ({guestList.length} Tamu)
                </h2>
                <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                  {guestList.map((guest, idx) => {
                    const url = buildGuestInvitationUrl(guest, sessionInput);
                    const waUrl = buildWaShareLink(guest, url);
                    const copyKey = `guest-${idx}`;
                    return (
                      <div
                        key={`${guest}-${idx}`}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-slate-900 truncate">{guest}</p>
                          <p className="text-xs text-slate-500 truncate font-mono mt-0.5">{url}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => copyText(url, copyKey)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                          >
                            {copiedId === copyKey ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" /> Tersalin
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Salin Link
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigateToInvitation(guest)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-300 cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Uji Tamu
                          </button>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                          >
                            <Send className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* SECTION: RSVP & KEAMANAN */}
          {activeSection === 'rsvp' && (
            <div className="space-y-6">
              <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-slate-800" />
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-slate-900">
                        Keamanan Halaman Admin
                      </h2>
                      <p className="text-xs text-slate-500">
                        Pasang PIN opsional agar halaman <code>/admin</code> hanya bisa dibuka oleh
                        pemilik acara.
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      data.appearance.adminPin
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {data.appearance.adminPin ? (
                      <>
                        <Lock className="w-3 h-3" /> PIN Aktif
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3" /> Tanpa PIN
                      </>
                    )}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="Isi PIN baru (kosongkan untuk tanpa PIN)"
                    value={data.appearance.adminPin}
                    onChange={(e) =>
                      onChangeData({
                        ...data,
                        appearance: { ...data.appearance, adminPin: e.target.value.trim() },
                      })
                    }
                    className="flex-1 min-w-[220px] rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono"
                  />
                  {data.appearance.adminPin && (
                    <button
                      type="button"
                      onClick={() => {
                        onChangeData({
                          ...data,
                          appearance: { ...data.appearance, adminPin: '' },
                        });
                        showToast('PIN Admin dinonaktifkan.');
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Hapus PIN
                    </button>
                  )}
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-slate-900">
                      Rekap RSVP &amp; Ucapan Doa
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Total Ucapan: <strong>{wishes.length}</strong> • Hadir:{' '}
                      <strong>{statsHadir.length}</strong> undangan ({totalTamuHadir} orang)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportWishesCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Unduh CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetWishes();
                        showToast('Daftar RSVP dikembalikan ke contoh awal.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Contoh
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {wishes.map((wish) => (
                    <div
                      key={wish.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm text-slate-900">{wish.name}</p>
                            <p className="text-xs text-slate-500">{wish.relation}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                                wish.attendance === 'hadir'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : wish.attendance === 'ragu'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {wish.attendance === 'hadir'
                                ? `Hadir (${wish.guestCount})`
                                : wish.attendance === 'ragu'
                                  ? 'InsyaAllah'
                                  : 'Berhalangan'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteWish(wish.id)}
                              className="p-1 text-rose-500 hover:bg-rose-100 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          “{wish.message}”
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
