import React, { useState } from 'react';
import { Check, Copy, Heart, Package, Send, Settings2 } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { getBabyDisplayName } from '../utils/storage';

interface DigitalGiftSectionProps {
  data: InvitationData;
  onNavigateToAdmin?: () => void;
}

export const DigitalGiftSection: React.FC<DigitalGiftSectionProps> = ({
  data,
  onNavigateToAdmin,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const whatsappConfirmUrl = `https://wa.me/${data.gift.whatsappConfirmNumber}?text=${encodeURIComponent(
    `Assalamu'alaikum, saya ingin mengonfirmasi pengiriman tanda kasih/kado untuk Aqiqah ananda ${getBabyDisplayName(data.baby)}.`
  )}`;

  const giftTabs: Array<{ id: string; label: string }> = [
    ...data.gift.accounts.map((acc) => ({
      id: acc.id,
      label: acc.bankName.split('(')[0].trim().slice(0, 14),
    })),
    ...(data.gift.shippingAddress ? [{ id: 'shipping', label: 'Kado Fisik' }] : []),
  ];

  const activeTab = giftTabs[selectedIdx] ?? giftTabs[0];
  const activeAccount = data.gift.accounts.find((a) => a.id === activeTab?.id);
  const hasGiftSection = data.gift.enabled && giftTabs.length > 0;

  const fatherLine = `Bapak ${data.parents.fatherName}`.trim();
  const motherLine = `Ibu ${data.parents.motherName}`.trim();
  const longestParentLen = Math.max(fatherLine.length, motherLine.length);
  const parentFontSizeClass =
    longestParentLen > 42
      ? 'text-[clamp(0.78rem,2.9vw,1.2rem)]'
      : longestParentLen > 34
        ? 'text-[clamp(0.88rem,3.4vw,1.3rem)]'
        : longestParentLen > 24
          ? 'text-[clamp(0.98rem,3.9vw,1.425rem)]'
          : 'text-[clamp(1.1rem,4.5vw,1.55rem)]';

  const renderParentsBlock = (extraClassName = '') => (
    <div
      className={`font-serif font-semibold text-t-ink leading-snug space-y-0.5 max-w-full ${parentFontSizeClass} ${extraClassName}`}
    >
      <p className="whitespace-nowrap">{fatherLine}</p>
      <p className="text-[11px] sm:text-xs font-normal italic text-t-accent-dark">&amp;</p>
      <p className="whitespace-nowrap">{motherLine}</p>
    </div>
  );

  const renderLoveNote = () => (
    <p className="text-[11px] font-medium text-t-ink-muted inline-flex items-center justify-center gap-1.5">
      Dengan kasih <Heart className="w-3 h-3 text-t-primary fill-t-primary" /> untuk{' '}
      <span className="font-semibold text-t-ink">{data.baby.nickname}</span>
    </p>
  );

  const renderAdminFooterButton = () =>
    data.appearance.showFooterAdminLink && onNavigateToAdmin ? (
      <button
        type="button"
        onClick={onNavigateToAdmin}
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-t-ink-muted hover:text-t-primary-dark underline underline-offset-4 decoration-t-accent/40 transition cursor-pointer"
      >
        <Settings2 className="w-3 h-3" />
        Halaman Admin Pemilik Acara
      </button>
    ) : null;

  if (!hasGiftSection) {
    return (
      <section className="px-4 sm:px-8 w-full max-w-2xl mx-auto flex flex-col justify-center gap-4 sm:gap-5 text-center">
        {/* Clean Editorial Closing Header */}
        <div className="scroll-reveal space-y-1.5">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] text-t-primary-dark">
            Penutup
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold foil-text leading-tight">
            Hatur Terima Kasih
          </h2>
        </div>

        {/* Balanced Stationery Closing Card */}
        <div className="scroll-stagger editorial-sheet rounded-[24px] sm:rounded-[28px] px-3 py-7 sm:px-10 sm:py-9 w-full space-y-4">
          <div className="flex items-center justify-center gap-3 opacity-80" aria-hidden="true">
            <span className="hairline-divider w-14 sm:w-20" />
            <span className="w-2 h-2 rotate-45 bg-t-accent shrink-0" />
            <span className="hairline-divider w-14 sm:w-20" />
          </div>

          <p className="font-arabic text-2xl sm:text-[1.75rem] font-bold text-t-accent-dark pt-0.5" dir="rtl">
            وَالسَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
          </p>

          <p className="text-xs sm:text-sm font-medium text-t-ink-soft max-w-md mx-auto leading-relaxed">
            Atas kehadiran serta doa keberkahan Bapak/Ibu/Saudara/i untuk buah hati kami, kami
            sekeluarga mengucapkan terima kasih yang sebesar-besarnya.
          </p>

          <div className="hairline-divider max-w-[160px] mx-auto" />

          <div className="space-y-1.5 pt-0.5">
            <p className="text-[8px] sm:text-[9px] uppercase tracking-[0.22em] font-medium text-t-accent-dark/85">
              Kami Yang Berbahagia
            </p>
            {renderParentsBlock()}
          </div>

          <div className="pt-1">{renderLoveNote()}</div>
        </div>

        {data.appearance.showFooterAdminLink && onNavigateToAdmin && (
          <div className="pt-1 flex justify-center">{renderAdminFooterButton()}</div>
        )}
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-8 w-full max-w-2xl mx-auto flex flex-col justify-center gap-4 sm:gap-6 text-center">
      {/* Clean Editorial Gift Switcher */}
      <div className="scroll-reveal space-y-4">
          <div className="space-y-1">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] text-t-primary-dark">
              Tanda Kasih
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold foil-text leading-tight">
              Amplop Digital &amp; Kado
            </h2>
            <p className="text-xs sm:text-sm font-medium text-t-ink-soft max-w-md mx-auto leading-relaxed">
              {data.gift.introText}
            </p>
          </div>

          {/* Minimalist Underline Selector */}
          <div className="flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-5 border-b border-t-accent/25">
              {giftTabs.map((t, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`relative pb-2 text-[11px] uppercase tracking-[0.18em] font-semibold transition cursor-pointer ${
                      active ? 'text-t-primary-dark' : 'text-t-ink-subtle hover:text-t-ink'
                    }`}
                  >
                    {t.label}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-t-primary-dark" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single Quiet-Luxury Account Sheet (No Fake Chip Icons or Double Cards!) */}
          {activeAccount && (
            <div className="editorial-sheet rounded-[24px] px-5 py-4 sm:px-8 sm:py-6 max-w-md mx-auto space-y-3">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-t-accent-dark">
                  {activeAccount.bankName}
                </p>
                <p className="font-mono text-xl sm:text-2xl font-bold text-t-ink tracking-[0.12em]">
                  {activeAccount.accountNumber}
                </p>
                <p className="text-xs font-medium text-t-ink-soft">
                  a.n. {activeAccount.accountHolder}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopy(activeAccount.accountNumber, activeAccount.id)}
                  className="editorial-btn-primary inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {copiedId === activeAccount.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Nomor</span>
                    </>
                  )}
                </button>
                {data.gift.whatsappConfirmNumber && (
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-t-ink text-xs font-semibold"
                  >
                    <Send className="w-3 h-3 text-t-accent-dark" />
                    Konfirmasi WA
                  </a>
                )}
              </div>
            </div>
          )}

          {activeTab?.id === 'shipping' && data.gift.shippingAddress && (
            <div className="editorial-sheet rounded-[24px] px-6 py-5 sm:px-8 sm:py-6 max-w-md mx-auto space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] font-semibold text-t-accent-dark">
                <Package className="w-3.5 h-3.5" />
                Alamat Pengiriman Kado
              </p>
              <p className="text-xs sm:text-sm font-bold text-t-ink">
                Penerima: {data.gift.shippingRecipient}
              </p>
              <p className="text-xs font-medium text-t-ink-soft leading-relaxed">
                {data.gift.shippingAddress}
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `${data.gift.shippingRecipient} — ${data.gift.shippingAddress}`,
                    'shipping-addr'
                  )
                }
                className="editorial-btn-ghost inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-t-ink cursor-pointer"
              >
                {copiedId === 'shipping-addr' ? (
                  <>
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--t-status-hadir)' }} />
                    Alamat Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-t-accent-dark" />
                    Salin Alamat
                  </>
                )}
              </button>
            </div>
          )}
        </div>

      {/* Open Editorial Closing Blessing (Directly on Warm Golden Horizon — No Heavy Second Card!) */}
      <div className="scroll-stagger space-y-2.5 pt-1">
        <div className="hairline-divider max-w-[200px] mx-auto" />
        <p className="font-arabic text-xl sm:text-2xl font-bold text-t-accent-dark pt-1" dir="rtl">
          وَالسَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
        </p>
        <p className="text-xs sm:text-sm font-medium text-t-ink-soft max-w-md mx-auto leading-relaxed">
          Atas kehadiran serta doa keberkahan Bapak/Ibu/Saudara/i untuk buah hati kami, kami
          sekeluarga mengucapkan terima kasih yang sebesar-besarnya.
        </p>
        {renderParentsBlock()}
        <div className="pt-2 flex flex-col items-center gap-2">
          {renderLoveNote()}
          {renderAdminFooterButton()}
        </div>
      </div>
    </section>
  );
};
