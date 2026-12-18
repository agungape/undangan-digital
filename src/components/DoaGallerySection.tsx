import React, { useState } from 'react';
import { Heart, HeartHandshake } from 'lucide-react';
import { InvitationData } from '../types/invitation';

interface DoaGallerySectionProps {
  data: InvitationData;
  aamiinCount: number;
  onTapAamiin: () => void;
}

interface FloatingParticle {
  id: number;
  hx: string;
}

export const DoaGallerySection: React.FC<DoaGallerySectionProps> = ({
  data,
  aamiinCount,
  onTapAamiin,
}) => {
  const [showLatin, setShowLatin] = useState(true);
  const [justTapped, setJustTapped] = useState(false);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);

  if (!data.features.showDoa) return null;

  const handleAamiin = () => {
    onTapAamiin();
    setJustTapped(true);
    const now = Date.now();
    const burst: FloatingParticle[] = [
      { id: now + 1, hx: '-16px' },
      { id: now + 2, hx: '4px' },
      { id: now + 3, hx: '18px' },
    ];
    setParticles((prev) => [...prev.slice(-6), ...burst]);
    window.setTimeout(() => setJustTapped(false), 700);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !burst.some((b) => b.id === p.id)));
    }, 1250);
  };

  return (
    <section className="px-6 sm:px-8 w-full max-w-2xl mx-auto flex flex-col justify-center">
      {/* Minimalist Architectural Arch Doa */}
      <div className="scroll-reveal editorial-sheet rounded-t-[110px] sm:rounded-t-[170px] rounded-b-[24px] sm:rounded-b-[28px] px-5 pt-8 pb-6 sm:px-12 sm:pt-14 sm:pb-10 text-center space-y-3.5 sm:space-y-5">
        <div className="space-y-1">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] text-t-primary-dark">
            Doa Keberkahan
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold foil-text leading-tight">
            Doa Untuk {data.baby.nickname}
          </h2>
        </div>

        <div className="space-y-3">
          <p
            className="ink-seq-1 font-arabic text-xl sm:text-3xl font-bold leading-[2] text-t-ink"
            dir="rtl"
          >
            بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ
          </p>

          {showLatin && (
            <p className="ink-seq-2 text-xs font-medium italic text-t-accent-dark max-w-md mx-auto">
              “Baarakallahu laka fil mauhuubi laka, wasyakartal waahiba, wabalagha asyuddahu,
              waruziqta birrahu.”
            </p>
          )}

          <div className="hairline-divider max-w-[180px] mx-auto" />

          <p className="ink-seq-3 text-xs sm:text-sm font-medium text-t-ink-soft leading-relaxed max-w-md mx-auto">
            “Semoga Allah memberkahi anak yang dianugerahkan kepadamu, semoga engkau bersyukur
            kepada Sang Pemberi, semoga ia mencapai usia dewasanya dan engkau dikaruniai bakti
            darinya.”
          </p>

          <button
            type="button"
            onClick={() => setShowLatin((s) => !s)}
            className="text-[11px] font-semibold text-t-accent-dark hover:text-t-ink underline underline-offset-4 decoration-t-accent/45 transition cursor-pointer"
          >
            {showLatin ? 'Sembunyikan transliterasi' : 'Tampilkan transliterasi'}
          </button>
        </div>

        <div className="ink-seq-4 pt-1 flex flex-col items-center gap-1.5">
          <div className="relative inline-flex items-center justify-center">
            {particles.map((p) => (
              <span
                key={p.id}
                style={{ ['--hx' as string]: p.hx }}
                className="animate-heart-rise absolute -top-2 pointer-events-none text-t-primary"
              >
                <Heart className="w-3.5 h-3.5 fill-t-primary" />
              </span>
            ))}
            <button
              type="button"
              onClick={handleAamiin}
              className={`editorial-btn-primary inline-flex items-center gap-2.5 px-7 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
                justTapped ? 'scale-[1.03]' : ''
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Aamiin-kan Doa</span>
              <span className="opacity-60 font-normal">|</span>
              <span className="tabular-nums">{aamiinCount}</span>
            </button>
          </div>
          {justTapped && (
            <p className="text-[11px] font-medium text-t-accent-dark">
              Jazakumullahu khairan atas doa terbaiknya.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
