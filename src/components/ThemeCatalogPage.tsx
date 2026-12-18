import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Eye, MessageCircle, Sparkles } from 'lucide-react';
import { THEME_LIST, ThemeId, ThemePreset } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { buildThemePreviewUrl } from '../utils/storage';

interface ThemeCatalogPageProps {
  data: InvitationData;
  currentServerThemeId: ThemeId;
  onOpenTheme: (themeId: ThemeId) => void;
}

function getShortThemeLabel(theme: ThemePreset): string {
  return theme.name.split('&')[0].replace(/,.*/, '').trim();
}

export const ThemeCatalogPage: React.FC<ThemeCatalogPageProps> = ({
  data,
  currentServerThemeId,
  onOpenTheme,
}) => {
  const [copiedThemeId, setCopiedThemeId] = useState<ThemeId | null>(null);

  const handleCopyThemeUrl = async (themeId: ThemeId) => {
    const url = buildThemePreviewUrl(themeId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedThemeId(themeId);
      window.setTimeout(() => setCopiedThemeId((prev) => (prev === themeId ? null : prev)), 2200);
    } catch {
      // Clipboard blocked on non-HTTPS context
    }
  };

  const whatsappDigits = data.gift.whatsappConfirmNumber.replace(/\D/g, '');
  const whatsappConsultUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Assalamualaikum, saya tertarik dengan desain undangan digital Aqiqah yang ada di katalog.'
      )}`
    : '';

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-slate-800 relative overflow-x-hidden">
      {/* Subtle Ambient Gold Glows */}
      <div
        className="pointer-events-none fixed -top-40 -left-32 w-[30rem] h-[30rem] rounded-full blur-[120px] opacity-40"
        style={{ backgroundColor: '#EAD59B' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-40 -right-32 w-[32rem] h-[32rem] rounded-full blur-[120px] opacity-35"
        style={{ backgroundColor: '#C9DEC9' }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {/* Boutique Header */}
        <header className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-amber-300/60 shadow-2xs text-[11px] uppercase tracking-[0.24em] font-semibold text-amber-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Koleksi Tema • {THEME_LIST.length} Desain Eksklusif
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
            Katalog Tema Undangan Aqiqah
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Silakan pilih tema di bawah untuk mencoba langsung undangan jadinya secara penuh —
            lengkap dengan animasi segel pembuka, musik latar, efek transisi lipat buku, galeri
            foto, hingga ucapan RSVP interaktif.
          </p>
        </header>

        {/* Theme Showcase Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {THEME_LIST.map((theme) => {
            const isLight = theme.id === 'ivory';
            const isFeatured = theme.id === currentServerThemeId;
            const shortTitle = getShortThemeLabel(theme);

            return (
              <article
                key={theme.id}
                className="group bg-white rounded-[26px] border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Miniature Live Invitation Cover Preview */}
                <button
                  type="button"
                  onClick={() => onOpenTheme(theme.id)}
                  className="relative w-full p-5 sm:p-6 text-center cursor-pointer overflow-hidden focus:outline-none"
                  style={{ backgroundColor: theme.swatches.bg }}
                >
                  {/* Decorative Hairline Frame */}
                  <div
                    className="rounded-[18px] border px-4 py-6 sm:py-7 flex flex-col items-center gap-3 transition-transform duration-500 group-hover:scale-[1.015]"
                    style={{
                      borderColor: `${theme.swatches.accent}66`,
                      background: isLight
                        ? 'radial-gradient(circle at 50% 25%, rgba(239, 246, 238, 0.9), rgba(255,255,255,0.96))'
                        : 'radial-gradient(circle at 50% 20%, rgba(255,255,255,0.06), rgba(0,0,0,0.18))',
                    }}
                  >
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: theme.swatches.blush,
                          color: isLight ? theme.swatches.primaryDark : '#F7EFE2',
                          borderColor: `${theme.swatches.accent}55`,
                        }}
                      >
                        {theme.recommendedFor}
                      </span>
                      {isFeatured && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                          Pilihan Utama
                        </span>
                      )}
                    </div>

                    {/* Portrait / Illustration Ring */}
                    <div
                      className="w-20 h-24 rounded-t-full rounded-b-xl overflow-hidden border-2 shadow-sm bg-white"
                      style={{ borderColor: theme.swatches.accent }}
                    >
                      <img
                        src={theme.defaultIllustration}
                        alt={`Ilustrasi tema ${theme.name}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      <p
                        className="text-[9px] uppercase tracking-[0.26em] font-semibold"
                        style={{ color: theme.swatches.accent }}
                      >
                        Walimatul Aqiqah
                      </p>
                      <p
                        className="font-script font-semibold text-3xl leading-[1.2] pb-0.5"
                        style={{
                          color: theme.swatches.primaryDark,
                        }}
                      >
                        {data.baby.nickname}
                      </p>
                      <p
                        className="text-[11px] font-medium"
                        style={{
                          color: isLight ? '#475569' : 'rgba(248, 244, 236, 0.78)',
                        }}
                      >
                        {data.event.dateDisplay}
                      </p>
                    </div>

                    {/* Mini Color Swatches */}
                    <div className="flex items-center gap-1.5 pt-1" aria-hidden="true">
                      {[
                        theme.swatches.bg,
                        theme.swatches.primary,
                        theme.swatches.accent,
                        theme.swatches.blush,
                      ].map((hex, i) => (
                        <span
                          key={`${theme.id}-dot-${i}`}
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </button>

                {/* Card Details & Actions */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-xl font-bold text-slate-900 leading-snug">
                      {theme.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {theme.tagline}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenTheme(theme.id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition hover:opacity-95 cursor-pointer border"
                      style={{
                        backgroundColor: isLight ? theme.swatches.primaryDark : theme.swatches.bg,
                        color: '#FAF6EE',
                        borderColor: `${theme.swatches.accent}88`,
                      }}
                    >
                      <Eye className="w-4 h-4" />
                      <span>Lihat Undangan ({shortTitle})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyThemeUrl(theme.id)}
                      title={`Salin link preview tema ${theme.name}`}
                      aria-label={`Salin link tema ${theme.name}`}
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer shrink-0"
                    >
                      {copiedThemeId === theme.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Optional Boutique WhatsApp CTA (No Admin Link Exposed to Customers) */}
        <footer className="text-center pt-2 pb-4 space-y-3">
          {whatsappConsultUrl ? (
            <div className="inline-flex flex-col sm:flex-row items-center gap-3 px-6 py-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <p className="text-xs sm:text-sm text-slate-600">
                Sudah menemukan tema yang cocok untuk acara si kecil?
              </p>
              <a
                href={whatsappConsultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition"
              >
                <MessageCircle className="w-4 h-4" />
                Hubungi via WhatsApp
              </a>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Di dalam tampilan undangan, Anda juga dapat berpindah antar tema langsung lewat tombol{' '}
              <strong>Ganti Tema</strong> di pojok kiri bawah.
            </p>
          )}
        </footer>
      </div>
    </div>
  );
};
