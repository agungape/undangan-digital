import React, { useState } from 'react';
import { InvitationData } from '../types/invitation';
import { getHeadingFontClass } from '../utils/storage';
import {
  EnvelopeCornerFiligree,
  EnvelopeCrownDivider,
  WaxSealRoseSvg,
} from './OrnamentSvg';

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
    }, 1050);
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
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-800 ${
        isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-hidden={isOpen}
    >
      {/* LEFT ENVELOPE LEAF */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 overflow-hidden transition-transform duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          doorsParted ? '-translate-x-full shadow-[16px_0_52px_rgba(0,0,0,0.45)]' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-[200%] envelope-door-surface pointer-events-none">
          <div className="absolute inset-0 silk-grain" />
        </div>
        <div className="absolute top-4 bottom-4 left-4 right-0 sm:top-7 sm:bottom-7 sm:left-7 border border-t-accent/40 border-r-0 rounded-l-2xl pointer-events-none" />
        <div className="absolute top-6 bottom-6 left-6 right-0 sm:top-9 sm:bottom-9 sm:left-9 border border-t-accent/18 border-r-0 rounded-l-xl pointer-events-none" />
        <EnvelopeCornerFiligree className="absolute top-[28px] left-[28px] sm:top-[42px] sm:left-[42px] w-7 h-7 sm:w-9 sm:h-9 text-t-accent pointer-events-none" />
        <EnvelopeCornerFiligree className="absolute bottom-[28px] left-[28px] sm:bottom-[42px] sm:left-[42px] w-7 h-7 sm:w-9 sm:h-9 text-t-accent -scale-y-100 pointer-events-none" />
      </div>

      {/* RIGHT ENVELOPE LEAF */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 overflow-hidden transition-transform duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          doorsParted ? 'translate-x-full shadow-[-16px_0_52px_rgba(0,0,0,0.45)]' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-[200%] envelope-door-surface pointer-events-none">
          <div className="absolute inset-0 silk-grain" />
        </div>
        <div className="absolute top-4 bottom-4 right-4 left-0 sm:top-7 sm:bottom-7 sm:right-7 border border-t-accent/40 border-l-0 rounded-r-2xl pointer-events-none" />
        <div className="absolute top-6 bottom-6 right-6 left-0 sm:top-9 sm:bottom-9 sm:right-9 border border-t-accent/18 border-l-0 rounded-r-xl pointer-events-none" />
        <EnvelopeCornerFiligree className="absolute top-[28px] right-[28px] sm:top-[42px] sm:right-[42px] w-7 h-7 sm:w-9 sm:h-9 text-t-accent -scale-x-100 pointer-events-none" />
        <EnvelopeCornerFiligree className="absolute bottom-[28px] right-[28px] sm:bottom-[42px] sm:right-[42px] w-7 h-7 sm:w-9 sm:h-9 text-t-accent scale-[-1] pointer-events-none" />
      </div>

      {/* CENTER EDITORIAL LETTERPRESS OVERLAY & 3D WAX SEAL */}
      <div
        className={`relative z-10 h-full w-full flex flex-col items-center justify-center px-8 sm:px-12 text-center transition-all duration-700 ease-out ${
          doorsParted ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <div className="max-w-md w-full flex flex-col items-center gap-4 sm:gap-5">
          {/* Open Embossed Title Typography */}
          <div className="space-y-2">
            <p className="font-arabic text-xl sm:text-2xl font-bold text-t-accent-dark" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <EnvelopeCrownDivider className="w-36 h-4 mx-auto text-t-accent" />
            <div className="pt-0.5">
              <span className="inline-block px-4 py-1 rounded-full bg-t-blush border border-t-accent/55 text-[10px] sm:text-xs uppercase tracking-[0.24em] font-bold text-t-primary-dark shadow-2xs">
                {eventHeadline}
              </span>
            </div>
            {data.event.subtitle && (
              <p className="text-[11px] sm:text-xs font-medium text-t-ink-muted tracking-wider">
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
              <span className="text-t-accent/70 font-normal mr-2">—</span>
              {data.baby.fullName}
              <span className="text-t-accent/70 font-normal ml-2">—</span>
            </p>
          </div>

          {/* 3D INTERACTIVE WAX SEAL WITH PERFECTLY ALIGNED RIBBON ACCENTS */}
          <div className="w-full pt-1 flex flex-col items-center justify-center gap-3">
            <div className="w-full max-w-xs flex items-center justify-center gap-4">
              <span className="envelope-satin-ribbon flex-1" aria-hidden="true" />
              <div className="relative flex items-center justify-center shrink-0">
                <span
                  className="wax-ambient-glow absolute -inset-6 rounded-full pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle, var(--t-glow-b) 0%, transparent 68%)',
                  }}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={handleTapSeal}
                  aria-label="Ketuk Segel Lilin untuk Membuka Undangan"
                  className="group relative w-22 h-22 sm:w-28 sm:h-28 rounded-full wax-seal-3d flex items-center justify-center hover:scale-[1.05] active:scale-95 transition-transform duration-300 cursor-pointer"
                >
                  <WaxSealRoseSvg className="w-17 h-17 sm:w-22 sm:h-22 transition-transform duration-500 group-hover:rotate-6" />
                </button>
              </div>
              <span className="envelope-satin-ribbon flex-1" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={handleTapSeal}
              className="group inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-t-primary-dark hover:text-t-accent-dark transition cursor-pointer"
            >
              <span className="w-3 h-px bg-t-accent/65 transition-all group-hover:w-5" />
              <span>Ketuk Segel Untuk Membuka</span>
              <span className="w-3 h-px bg-t-accent/65 transition-all group-hover:w-5" />
            </button>
          </div>

          {/* Royal Gold-Framed Guest Nameplate Plaque (Positioned comfortably lower) */}
          <div className="mt-4 sm:mt-6 w-full max-w-xs sm:max-w-sm rounded-2xl border border-t-accent/38 bg-t-bg/85 px-6 py-4 shadow-[0_14px_34px_-18px_var(--t-shadow)] space-y-1.5">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.26em] text-t-ink-subtle font-semibold">
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p className="font-serif text-xl sm:text-2xl font-bold text-t-ink break-words leading-snug">
              {guestName || 'Tamu Undangan Tercinta'}
            </p>
            {sessionLabel && (
              <p className="text-xs font-semibold text-t-primary-dark pt-0.5">{sessionLabel}</p>
            )}
            <div className="hairline-divider max-w-[140px] mx-auto opacity-75" />
            <p className="text-[11px] font-medium text-t-ink-muted tracking-wide">
              {data.event.dateDisplay}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
