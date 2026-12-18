import React, { useState } from 'react';
import { InvitationData } from '../types/invitation';
import { getHeadingFontClass } from '../utils/storage';
import { WaxSealRoseSvg } from './OrnamentSvg';

interface CoverScreenProps {
  data: InvitationData;
  guestName: string;
  sessionLabel: string;
  isOpen: boolean;
  onStartUnlock?: () => void;
  onOpen: () => void;
}

export const CoverScreen: React.FC<CoverScreenProps> = ({
  data,
  guestName,
  sessionLabel,
  isOpen,
  onStartUnlock,
  onOpen,
}) => {
  const [isOpeningAnim, setIsOpeningAnim] = useState(false);

  const handleTapSeal = () => {
    if (isOpeningAnim || isOpen) return;
    setIsOpeningAnim(true);
    onStartUnlock?.();
    window.setTimeout(() => {
      onOpen();
    }, 820);
  };

  React.useEffect(() => {
    if (!isOpen) {
      setIsOpeningAnim(false);
    }
  }, [isOpen]);

  const doorsParted = isOpeningAnim || isOpen;

  const eventHeadline = /aqiqah/i.test(data.event.title)
    ? `Undangan ${data.event.title}`
    : `Undangan Aqiqah — ${data.event.title}`;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-700 ${
        isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-hidden={isOpen}
    >
      {/* LEFT ENVELOPE LEAF — Seamless 100vw surface clipped cleanly without a center line */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 overflow-hidden transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          doorsParted ? '-translate-x-full shadow-[12px_0_44px_rgba(0,0,0,0.42)]' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-[200%] envelope-door-surface pointer-events-none">
          <div className="absolute inset-0 silk-grain" />
        </div>
        <div className="absolute inset-4 sm:inset-7 border border-t-accent/45 border-r-0 pointer-events-none" />
        <div className="absolute inset-6 sm:inset-9 border border-t-accent/20 border-r-0 pointer-events-none" />
      </div>

      {/* RIGHT ENVELOPE LEAF */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 overflow-hidden transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          doorsParted ? 'translate-x-full shadow-[-12px_0_44px_rgba(0,0,0,0.42)]' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-[200%] envelope-door-surface pointer-events-none">
          <div className="absolute inset-0 silk-grain" />
        </div>
        <div className="absolute inset-4 sm:inset-7 border border-t-accent/45 border-l-0 pointer-events-none" />
        <div className="absolute inset-6 sm:inset-9 border border-t-accent/20 border-l-0 pointer-events-none" />
      </div>

      {/* CENTER EDITORIAL LETTERPRESS OVERLAY & 3D WAX SEAL */}
      <div
        className={`relative z-10 h-full w-full flex flex-col items-center justify-center px-6 text-center transition-all duration-500 ${
          doorsParted ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <div className="max-w-sm w-full flex flex-col items-center gap-5 sm:gap-7">
          {/* Open Embossed Title Typography — Clearly announcing Aqiqah */}
          <div className="space-y-2.5">
            <p className="font-arabic text-xl sm:text-2xl font-bold text-t-accent-dark" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <div>
              <span className="inline-block px-4 py-1 rounded-full bg-t-blush border border-t-accent/45 text-[11px] sm:text-xs uppercase tracking-[0.22em] font-bold text-t-primary-dark shadow-2xs">
                {eventHeadline}
              </span>
            </div>
            {data.event.subtitle && (
              <p className="text-[11px] sm:text-xs font-medium text-t-ink-muted tracking-wide">
                {data.event.subtitle}
              </p>
            )}
            <h1
              className={`${getHeadingFontClass(
                data.appearance.headingStyle,
                'cover'
              )} foil-text leading-none pt-1`}
            >
              {data.baby.nickname}
            </h1>
            <p className="font-serif text-lg sm:text-xl font-bold text-t-ink tracking-wide">
              {data.baby.fullName}
            </p>
          </div>

          {/* 3D INTERACTIVE WAX SEAL (Clean ambient warmth, zero ping ring) */}
          <div className="flex flex-col items-center justify-center gap-3.5">
            <div className="relative flex items-center justify-center">
              <span
                className="wax-ambient-glow absolute -inset-4 rounded-full blur-xl pointer-events-none"
                style={{ backgroundColor: 'var(--t-glow-b)' }}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={handleTapSeal}
                aria-label="Ketuk Segel Lilin untuk Membuka Undangan"
                className="group relative w-22 h-22 sm:w-30 sm:h-30 rounded-full wax-seal-3d flex items-center justify-center hover:scale-[1.04] active:scale-95 transition-transform duration-300 cursor-pointer"
              >
                <WaxSealRoseSvg className="w-17 h-17 sm:w-24 sm:h-24 drop-shadow-sm transition-transform duration-500 group-hover:rotate-6" />
              </button>
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-t-primary-dark">
              Ketuk Segel Untuk Membuka
            </p>
          </div>

          {/* Minimal Hairline Guest Dedication */}
          <div className="w-full max-w-xs space-y-2">
            <div className="hairline-divider w-full" />
            <div className="py-1 space-y-0.5">
              <p className="text-[10px] uppercase tracking-[0.24em] text-t-ink-subtle font-medium">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="font-serif text-xl sm:text-2xl font-semibold text-t-ink break-words">
                {guestName || 'Tamu Undangan Tercinta'}
              </p>
              {sessionLabel && (
                <p className="text-xs font-semibold text-t-primary-dark pt-0.5">{sessionLabel}</p>
              )}
              <p className="text-[11px] font-medium text-t-ink-muted tracking-wide pt-1">
                {data.event.dateDisplay}
              </p>
            </div>
            <div className="hairline-divider w-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
