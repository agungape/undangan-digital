import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { getHeadingFontClass } from '../utils/storage';

interface BabyProfileSectionProps {
  data: InvitationData;
  guestName?: string;
}

export const BabyProfileSection: React.FC<BabyProfileSectionProps> = ({ data, guestName }) => {
  const [selectedWordIndex, setSelectedWordIndex] = useState<number>(0);

  const hasMeanings = data.features.showNameMeanings && data.baby.nameMeanings.length > 0;
  const selectedMeaning = data.baby.nameMeanings[selectedWordIndex] ?? data.baby.nameMeanings[0];

  return (
    <section className="px-6 sm:px-8 w-full max-w-4xl mx-auto flex flex-col justify-center gap-3 sm:gap-5">
      {/* Serene Islamic Opening */}
      <div className="scroll-reveal text-center max-w-2xl mx-auto space-y-2">
        <p className="font-arabic text-xl sm:text-3xl font-bold text-t-accent-dark" dir="rtl">
          السَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
        </p>
        {guestName && (
          <p className="text-xs sm:text-sm uppercase tracking-[0.2em] font-semibold text-t-primary-dark">
            Untuk Yth. {guestName}
          </p>
        )}
        <p className="text-[13px] sm:text-[15px] font-medium text-t-ink-soft leading-relaxed">
          {data.parents.familyNote}
        </p>
      </div>

      {/* Quiet Luxury Two-Column Editorial Composition */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-12 items-center">
        {/* Clean Arch Portrait with Single Offset Gold Hairline */}
        <div className="scroll-stagger md:col-span-5 flex flex-col items-center">
          <div className="relative w-28 sm:w-44 md:w-52">
            <div
              className="absolute -inset-2.5 arch-frame border border-t-accent/40 pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative aspect-[3/3.6] arch-frame overflow-hidden bg-t-surface shadow-[0_24px_48px_-22px_var(--t-shadow)] ring-1 ring-t-accent/55">
              <img
                src={data.baby.photoUrl}
                alt={data.baby.fullName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Open Couture Typography + Clear Parents Block + Optional Arti Nama */}
        <div className="scroll-stagger-right md:col-span-7 space-y-3.5 sm:space-y-4 text-center md:text-left">
          <div className="space-y-1.5">
            <p className="ink-seq-1 text-xs sm:text-sm uppercase tracking-[0.26em] font-semibold text-t-primary-dark">
              {data.baby.childOrder}
            </p>
            <h1
              className={`${getHeadingFontClass(
                data.appearance.headingStyle,
                'hero'
              )} ink-seq-2 foil-text leading-[1.15] pb-1.5`}
            >
              {data.baby.nickname}
            </h1>
            <h2 className="ink-seq-3 font-serif text-2xl sm:text-[2rem] font-bold text-t-ink tracking-wide leading-tight">
              {data.baby.fullName}
            </h2>

            {/* Refined Subtle Parents Introduction */}
            <div className="ink-seq-4 pt-1.5 sm:pt-2 space-y-1">
              <div className="w-12 h-px bg-t-accent/40 mx-auto md:mx-0 mb-1.5" aria-hidden="true" />
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-medium text-t-accent-dark">
                Buah Hati Tercinta dari
              </p>
              <div className="font-serif text-[17px] sm:text-lg font-semibold text-t-ink leading-snug space-y-0.5">
                <p>Bapak {data.parents.fatherName}</p>
                <p className="text-xs sm:text-sm font-normal italic text-t-accent-dark">&amp;</p>
                <p>Ibu {data.parents.motherName}</p>
              </div>
            </div>
          </div>

          {/* Interactive Arti Nama (only section shown below when enabled) */}
          {hasMeanings && (
            <div className="pt-1 space-y-2.5">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                {data.baby.nameMeanings.map((item, idx) => (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    onClick={() => setSelectedWordIndex(idx)}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                      idx === selectedWordIndex
                        ? 'editorial-btn-primary'
                        : 'border border-t-accent/35 text-t-ink-soft hover:border-t-primary-dark'
                    }`}
                  >
                    {item.word}
                  </button>
                ))}
              </div>
              {selectedMeaning && (
                <div className="border-l-2 border-t-accent/60 pl-3.5 text-left space-y-0.5 max-w-lg mx-auto md:mx-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-base sm:text-lg font-bold text-t-primary-dark">
                      {selectedMeaning.word}
                    </span>
                    {selectedMeaning.arabic && (
                      <span className="font-arabic text-lg sm:text-xl text-t-accent-dark" dir="rtl">
                        {selectedMeaning.arabic}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-t-ink-soft leading-snug">
                    {selectedMeaning.meaning}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Whisper-Subtle Swipe Indicator */}
      <div className="pt-5 sm:pt-7 mt-1.5 sm:mt-2 flex flex-col items-center gap-1 text-t-ink-subtle animate-scroll-cue">
        <span className="text-[9px] uppercase tracking-[0.32em] font-medium">
          Geser untuk melanjutkan
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-t-accent-dark" />
      </div>
    </section>
  );
};
