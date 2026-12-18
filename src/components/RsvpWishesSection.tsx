import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Minus, Plus, Send, Users } from 'lucide-react';
import { RsvpWish } from '../types/invitation';

export interface WishSubmitResult {
  savedTo: 'server' | 'preview' | 'local';
  error?: string;
}

interface RsvpWishesSectionProps {
  babyNickname: string;
  initialGuestName: string;
  confettiColors: string[];
  wishes: RsvpWish[];
  onSubmitWish: (wish: RsvpWish) => Promise<WishSubmitResult> | WishSubmitResult | void;
}

const QUICK_DOA_PRESETS = [
  'Barakallahu fiikum, semoga menjadi anak sholeh/shalihah & penyejuk hati.',
  'Selamat aqiqahnya! Semoga sehat selalu, cerdas, dan diberkahi Allah SWT.',
];

export const RsvpWishesSection: React.FC<RsvpWishesSectionProps> = ({
  babyNickname,
  initialGuestName,
  confettiColors,
  wishes,
  onSubmitWish,
}) => {
  const [name, setName] = useState(initialGuestName);
  const [relation, setRelation] = useState('Keluarga / Sahabat');
  const [attendance, setAttendance] = useState<'hadir' | 'ragu' | 'tidak_hadir'>('hadir');
  const [guestCount, setGuestCount] = useState(2);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const [mobileTab, setMobileTab] = useState<'form' | 'wall'>('form');
  const [filterStatus, setFilterStatus] = useState<'all' | 'hadir' | 'ragu'>('all');

  useEffect(() => {
    if (initialGuestName) {
      setName(initialGuestName);
    }
  }, [initialGuestName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const newWish: RsvpWish = {
      id: `w-${Date.now()}`,
      name: name.trim(),
      relation: relation.trim() || 'Tamu Undangan',
      attendance,
      guestCount: attendance === 'tidak_hadir' ? 0 : guestCount,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const result = await onSubmitWish(newWish);
      setMessage('');
      setMobileTab('wall');

      if (result && typeof result === 'object' && 'savedTo' in result) {
        if (result.savedTo === 'server') {
          setSubmitFeedback({
            text: 'Alhamdulillah, ucapan & RSVP Anda telah tersimpan ke database server.',
            isError: false,
          });
        } else if (result.savedTo === 'preview') {
          setSubmitFeedback({
            text: 'Pratinjau ucapan berhasil ditampilkan (mode preview tema tidak menulis ke database).',
            isError: false,
          });
        } else {
          setSubmitFeedback({
            text: result.error
              ? `Ucapan tampil lokal (gagal simpan ke server: ${result.error}).`
              : 'Ucapan tersimpan di browser ini (server database belum terhubung).',
            isError: Boolean(result.error),
          });
        }
      } else {
        setSubmitFeedback({
          text: 'Alhamdulillah, ucapan Anda telah tersimpan.',
          isError: false,
        });
      }

      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: confettiColors,
        });
      } catch {
        // Ignore confetti errors
      }
    } finally {
      setIsSubmitting(false);
    }

    window.setTimeout(() => setSubmitFeedback(null), 5000);
  };

  const stats = useMemo(() => {
    const hadir = wishes.filter((w) => w.attendance === 'hadir');
    const totalPeople = hadir.reduce((sum, w) => sum + w.guestCount, 0);
    return {
      totalWishes: wishes.length,
      hadirCount: hadir.length,
      totalPeople,
    };
  }, [wishes]);

  const filteredWishes = useMemo(() => {
    return wishes.filter((w) => {
      if (filterStatus !== 'all' && w.attendance !== filterStatus) return false;
      return true;
    });
  }, [wishes, filterStatus]);

  return (
    <section className="px-6 sm:px-8 w-full max-w-5xl mx-auto flex flex-col justify-center gap-3 sm:gap-5">
      {/* Clean Editorial Header + Hairline Summary */}
      <div className="scroll-reveal text-center space-y-1.5">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.32em] font-semibold text-t-primary-dark">
          Konfirmasi &amp; Doa
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold foil-text leading-tight">
          RSVP &amp; Ucapan
        </h2>
        <div className="inline-flex items-center justify-center gap-3 text-xs font-medium text-t-ink-muted pt-0.5">
          <span>
            <strong className="text-t-ink">{stats.totalWishes}</strong> Ucapan
          </span>
          <span className="h-3 w-px bg-t-accent/40" aria-hidden="true" />
          <span>
            <strong style={{ color: 'var(--t-status-hadir)' }}>{stats.hadirCount}</strong> Hadir ({stats.totalPeople}{' '}
            org)
          </span>
        </div>
      </div>

      {/* Mobile Underline Switcher */}
      <div className="lg:hidden flex justify-center">
        <div className="inline-flex items-center gap-7 border-b border-t-accent/25">
          <button
            type="button"
            onClick={() => setMobileTab('form')}
            className={`relative pb-2 text-[11px] uppercase tracking-[0.18em] font-semibold transition cursor-pointer ${
              mobileTab === 'form' ? 'text-t-primary-dark' : 'text-t-ink-subtle'
            }`}
          >
            Tulis Ucapan
            {mobileTab === 'form' && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-t-primary-dark" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('wall')}
            className={`relative pb-2 text-[11px] uppercase tracking-[0.18em] font-semibold transition cursor-pointer ${
              mobileTab === 'wall' ? 'text-t-primary-dark' : 'text-t-ink-subtle'
            }`}
          >
            Doa Tamu ({wishes.length})
            {mobileTab === 'wall' && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-t-primary-dark" />
            )}
          </button>
        </div>
      </div>

      {/* Clean Two-Column Stationery Layout */}
      <div className="scroll-stagger grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Form Sheet */}
        <form
          onSubmit={handleSubmit}
          className={`${
            mobileTab === 'form' ? 'block' : 'hidden lg:block'
          } lg:col-span-5 editorial-sheet rounded-[24px] p-4 sm:p-6 space-y-2.5 sm:space-y-3`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            <input
              type="text"
              required
              placeholder="Nama Lengkap Tamu *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ backgroundColor: 'var(--t-input-bg)' }}
              className="w-full rounded-xl border border-t-accent/35 px-3.5 py-2 text-xs sm:text-sm font-medium text-t-ink placeholder:text-t-ink-subtle focus:outline-none focus:border-t-accent transition"
            />
            <input
              type="text"
              placeholder="Hubungan (Keluarga, Sahabat...)"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              style={{ backgroundColor: 'var(--t-input-bg)' }}
              className="w-full rounded-xl border border-t-accent/35 px-3.5 py-2 text-xs sm:text-sm font-medium text-t-ink placeholder:text-t-ink-subtle focus:outline-none focus:border-t-accent transition"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'hadir', label: 'Hadir' },
                { id: 'ragu', label: 'InsyaAllah' },
                { id: 'tidak_hadir', label: 'Berhalangan' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAttendance(opt.id)}
                className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
                  attendance === opt.id
                    ? 'editorial-btn-primary border-transparent'
                    : 'editorial-btn-ghost text-t-ink-soft'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {attendance !== 'tidak_hadir' && (
            <div
              style={{ backgroundColor: 'var(--t-chip-bg)' }}
              className="flex items-center justify-between rounded-xl border border-t-accent/25 px-3.5 py-1.5"
            >
              <span className="text-xs font-semibold text-t-ink-soft flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-t-accent-dark" />
                Jumlah Tamu
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                  style={{ backgroundColor: 'var(--t-input-bg)' }}
                  className="w-6 h-6 rounded-lg border border-t-accent/40 flex items-center justify-center text-t-ink cursor-pointer"
                  aria-label="Kurangi jumlah tamu"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold text-t-ink w-4 text-center tabular-nums">
                  {guestCount}
                </span>
                <button
                  type="button"
                  onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                  style={{ backgroundColor: 'var(--t-input-bg)' }}
                  className="w-6 h-6 rounded-lg border border-t-accent/40 flex items-center justify-center text-t-ink cursor-pointer"
                  aria-label="Tambah jumlah tamu"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <textarea
              required
              rows={2}
              placeholder={`Tuliskan doa terbaik untuk ${babyNickname}...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ backgroundColor: 'var(--t-input-bg)' }}
              className="w-full rounded-xl border border-t-accent/35 px-3.5 py-2 text-xs sm:text-sm font-medium text-t-ink placeholder:text-t-ink-subtle focus:outline-none focus:border-t-accent transition"
            />
            <div className="flex flex-wrap gap-2">
              {QUICK_DOA_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(preset)}
                  className="text-[10px] font-semibold text-t-accent-dark hover:text-t-primary-dark underline underline-offset-4 decoration-t-accent/40 cursor-pointer"
                >
                  + Gunakan Doa {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="editorial-btn-primary w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full font-semibold text-xs sm:text-sm cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            {isSubmitting ? 'Menyimpan...' : 'Kirim Konfirmasi & Doa'}
          </button>

          {submitFeedback && (
            <p
              style={{ color: submitFeedback.isError ? 'var(--t-status-absen)' : 'var(--t-status-hadir)' }}
              className="text-[11px] font-semibold text-center leading-snug"
            >
              {submitFeedback.text}
            </p>
          )}
        </form>

        {/* Clean Hairline-Divided Wishes Wall (Zero Nested Cards or Circle Avatars!) */}
        <div
          className={`${
            mobileTab === 'wall' ? 'block' : 'hidden lg:block'
          } lg:col-span-7 editorial-sheet rounded-[24px] p-4 sm:p-6 flex flex-col gap-2.5 sm:gap-3`}
        >
          {submitFeedback && (
            <p
              style={{ color: submitFeedback.isError ? 'var(--t-status-absen)' : 'var(--t-status-hadir)' }}
              className="lg:hidden text-[11px] font-semibold text-center pb-1"
            >
              {submitFeedback.text}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-t-accent/25">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-t-ink">
              Untaian Doa Tamu
            </h3>
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'hadir', label: 'Hadir' },
                  { id: 'ragu', label: 'InsyaAllah' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={`transition cursor-pointer ${
                    filterStatus === tab.id
                      ? 'text-t-primary-dark underline underline-offset-4'
                      : 'text-t-ink-subtle hover:text-t-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-t-accent/20 max-h-[215px] sm:max-h-[285px] overflow-y-auto pr-1.5">
            {filteredWishes.map((wish) => (
              <article key={wish.id} className="py-2.5 sm:py-3 first:pt-1 last:pb-1 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0 flex items-baseline gap-2">
                    <h4 className="font-serif text-base font-bold text-t-ink truncate">
                      {wish.name}
                    </h4>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-t-ink-subtle truncate">
                      {wish.relation}
                    </span>
                  </div>
                  <span
                    style={{
                      color:
                        wish.attendance === 'hadir'
                          ? 'var(--t-status-hadir)'
                          : wish.attendance === 'ragu'
                            ? 'var(--t-status-ragu)'
                            : 'var(--t-status-absen)',
                    }}
                    className="text-[10px] uppercase tracking-[0.12em] font-semibold shrink-0"
                  >
                    {wish.attendance === 'hadir'
                      ? `Hadir · ${wish.guestCount}`
                      : wish.attendance === 'ragu'
                        ? 'InsyaAllah'
                        : 'Berhalangan'}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] font-medium text-t-ink-soft leading-relaxed">
                  “{wish.message}”
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
