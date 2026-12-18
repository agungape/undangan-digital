import React, { useState } from 'react';
import { Check, ChevronUp, LayoutGrid, Palette, X } from 'lucide-react';
import { THEME_LIST, THEME_PRESETS, ThemeId } from '../data/themes';

interface PreviewThemeBarProps {
  activeThemeId: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
  onOpenCatalog: () => void;
}

export const PreviewThemeBar: React.FC<PreviewThemeBarProps> = ({
  activeThemeId,
  onSelectTheme,
  onOpenCatalog,
}) => {
  const [expanded, setExpanded] = useState(false);
  const current = THEME_PRESETS[activeThemeId] ?? THEME_PRESETS.ivory;
  const shortName = current.name.split('&')[0].replace(/,.*/, '').trim();

  return (
    <div className="fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-40 max-w-[calc(100vw-1.5rem)]">
      {expanded && (
        <div className="mb-2 w-72 sm:w-80 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-2xl p-3 space-y-2 text-slate-800">
          <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-amber-600" />
              Coba Tema Undangan
            </p>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Tutup pemilih tema"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            {THEME_LIST.map((theme) => {
              const active = theme.id === activeThemeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(theme.id);
                    setExpanded(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full border shrink-0 flex items-center justify-center"
                      style={{
                        backgroundColor: theme.swatches.bg,
                        borderColor: theme.swatches.accent,
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: theme.swatches.primary }}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{theme.name}</p>
                      <p
                        className={`text-[10px] truncate ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {theme.recommendedFor}
                      </p>
                    </div>
                  </div>
                  {active && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setExpanded(false);
              onOpenCatalog();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Lihat Semua di Halaman Katalog
          </button>
        </div>
      )}

      {/* Compact Non-Intrusive Pill */}
      <div
        className="inline-flex items-center gap-1.5 p-1 rounded-full border border-t-accent/55 backdrop-blur-md shadow-lg"
        style={{ backgroundColor: 'var(--t-audio-bg)' }}
      >
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-2 pl-2.5 pr-2.5 py-1.5 rounded-full text-t-ink hover:opacity-90 transition cursor-pointer"
        >
          <span
            className="w-3.5 h-3.5 rounded-full border shrink-0"
            style={{
              backgroundColor: current.swatches.bg,
              borderColor: current.swatches.accent,
            }}
          />
          <span className="text-[11px] font-semibold whitespace-nowrap">
            Tema: {shortName}
          </span>
          <ChevronUp
            className={`w-3.5 h-3.5 text-t-accent-dark transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onOpenCatalog}
          title="Buka halaman katalog semua tema"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold bg-black/5 hover:bg-black/10 text-t-ink transition cursor-pointer"
        >
          <LayoutGrid className="w-3 h-3 text-t-accent-dark" />
          <span className="hidden sm:inline">Katalog</span>
        </button>
      </div>
    </div>
  );
};
