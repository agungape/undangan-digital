import React, { useState } from 'react';
import { CalendarDays, Check, Clock, Copy, MapPin, Navigation, Shirt } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { CountdownSection } from './CountdownSection';
import { QrCodeLocation } from './QrCodeLocation';

interface EventScheduleSectionProps {
  data: InvitationData;
}

type EventViewTab = 'info' | 'map' | 'qr' | 'rundown';

export const EventScheduleSection: React.FC<EventScheduleSectionProps> = ({ data }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [activeTab, setActiveTab] = useState<EventViewTab>('info');

  const formattedAddress = [data.event.address, data.event.city]
    .map((part) => part.trim().replace(/,+\s*$/, ''))
    .filter(Boolean)
    .join(', ');

  const handleCopyAddress = async () => {
    const full = [data.event.venueName, data.event.address, data.event.city]
      .map((part) => part.trim().replace(/,+\s*$/, ''))
      .filter(Boolean)
      .join(', ');
    try {
      await navigator.clipboard.writeText(full);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    data.event.mapsEmbedQuery || `${data.event.venueName} ${data.event.address}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const availableTabs: Array<{ id: EventViewTab; label: string }> = [
    { id: 'info', label: 'Detail' },
    ...(data.features.showMapEmbed ? [{ id: 'map' as const, label: 'Peta' }] : []),
    ...(data.features.showQrLocation ? [{ id: 'qr' as const, label: 'QR Lokasi' }] : []),
    ...(data.features.showRundown && data.event.rundown.length > 0
      ? [{ id: 'rundown' as const, label: 'Rundown' }]
      : []),
  ];

  const resolvedTab = availableTabs.some((t) => t.id === activeTab) ? activeTab : 'info';

  return (
    <section className="px-6 sm:px-8 w-full max-w-3xl mx-auto flex flex-col justify-center gap-3.5 sm:gap-6">
      {/* Clean Editorial Header */}
      <div className="scroll-reveal text-center space-y-1">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.32em] font-semibold text-t-primary-dark">
          {data.event.title}
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold foil-text leading-tight">
          Waktu &amp; Lokasi
        </h2>
      </div>

      {/* Editorial Typographic Countdown */}
      {data.features.showCountdown && (
        <div className="scroll-reveal">
          <CountdownSection data={data} />
        </div>
      )}

      {/* Minimalist Underline View Switcher */}
      {availableTabs.length > 1 && (
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-6 border-b border-t-accent/25">
            {availableTabs.map((tab) => {
              const active = resolvedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-2 text-[11px] sm:text-xs uppercase tracking-[0.18em] font-semibold transition cursor-pointer ${
                    active ? 'text-t-primary-dark' : 'text-t-ink-subtle hover:text-t-ink'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-t-primary-dark" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Single Clean Luxury Silk Sheet (Clear Architectural Grid & Gold Finials) */}
      <div className="scroll-stagger editorial-sheet relative overflow-hidden rounded-[24px] sm:rounded-[28px] px-4 py-5 sm:px-9 sm:py-8 max-w-2xl w-full mx-auto">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-75"
          style={{
            background:
              'linear-gradient(90deg, transparent 5%, var(--t-accent) 50%, transparent 95%)',
          }}
          aria-hidden="true"
        />

        {resolvedTab === 'info' && (
          <div className="space-y-5 sm:space-y-6">
            {/* Two Architectural Zones: Waktu Pelaksanaan & Lokasi Acara */}
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-t-accent/25">
              {/* Zone 1: Waktu Pelaksanaan */}
              <div className="ink-seq-1 pb-4 sm:pb-0 sm:pr-7 text-center flex flex-col items-center justify-between gap-3">
                <div className="space-y-2 w-full">
                  <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-t-blush/80 border border-t-accent/35 text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-semibold text-t-accent-dark">
                    <CalendarDays className="w-3 h-3 text-t-primary-dark" />
                    <span>Hari &amp; Tanggal</span>
                  </div>

                  <p className="font-serif text-xl sm:text-[1.4rem] font-bold text-t-ink leading-snug">
                    {data.event.dateDisplay}
                  </p>

                  {data.event.hijriDateDisplay && (
                    <p className="text-[11px] sm:text-xs font-medium italic text-t-accent-dark">
                      {data.event.hijriDateDisplay}
                    </p>
                  )}
                </div>

                <div className="w-full pt-2.5 border-t border-t-accent/15 space-y-1">
                  <p className="text-[9px] uppercase tracking-[0.22em] font-semibold text-t-ink-subtle">
                    Pukul / Waktu Acara
                  </p>
                  <p className="inline-flex items-center justify-center gap-1.5 text-sm sm:text-base font-bold text-t-primary-dark tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-t-accent-dark shrink-0" />
                    <span>{data.event.timeDisplay}</span>
                  </p>
                </div>
              </div>

              {/* Zone 2: Lokasi Acara */}
              <div className="ink-seq-2 pt-4 sm:pt-0 sm:pl-7 text-center flex flex-col items-center justify-between gap-3">
                <div className="space-y-2 w-full">
                  <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-t-blush/80 border border-t-accent/35 text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-semibold text-t-accent-dark">
                    <MapPin className="w-3 h-3 text-t-primary-dark" />
                    <span>Lokasi Acara</span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-[1.4rem] font-bold text-t-ink leading-snug">
                    {data.event.venueName}
                  </h3>

                  <p className="text-xs sm:text-[13px] font-medium text-t-ink-soft max-w-xs mx-auto leading-relaxed">
                    {formattedAddress}
                  </p>
                </div>

                {data.event.dressCode && (
                  <div className="w-full pt-2.5 border-t border-t-accent/15 space-y-1">
                    <p className="text-[9px] uppercase tracking-[0.22em] font-semibold text-t-ink-subtle">
                      Nuansa Busana (Dress Code)
                    </p>
                    <p className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-t-ink">
                      <Shirt className="w-3.5 h-3.5 text-t-accent-dark shrink-0" />
                      <span>{data.event.dressCode}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Clear Luxury Action Row */}
            <div className="ink-seq-3 pt-4 border-t border-t-accent/20 flex flex-wrap justify-center gap-2.5 sm:gap-3">
              <a
                href={data.event.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold"
              >
                <Navigation className="w-3.5 h-3.5" />
                Buka Google Maps
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="editorial-btn-ghost inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-t-ink text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--t-status-hadir)' }} />
                    Alamat Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-t-accent-dark" />
                    Salin Alamat Lengkap
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {resolvedTab === 'map' && data.features.showMapEmbed && (
          <div className="space-y-3">
            <div className="aspect-[16/10] max-h-[250px] w-full rounded-2xl overflow-hidden bg-t-bg-alt border border-t-accent/25">
              <iframe
                title={`Peta lokasi ${data.event.venueName}`}
                src={mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-t-ink-soft truncate">{data.event.venueName}</span>
              <a
                href={data.event.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-semibold"
              >
                <Navigation className="w-3.5 h-3.5" />
                Petunjuk Arah
              </a>
            </div>
          </div>
        )}

        {resolvedTab === 'qr' && data.features.showQrLocation && (
          <div className="text-center space-y-1.5">
            <QrCodeLocation url={data.event.mapsUrl} venueName={data.event.venueName} />
            <p className="text-xs font-medium text-t-ink-soft">{data.event.venueName}</p>
          </div>
        )}

        {resolvedTab === 'rundown' && data.features.showRundown && (
          <div className="space-y-3 max-h-[270px] overflow-y-auto pr-1">
            {data.event.rundown.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-4 pb-3 border-b border-t-accent/20 last:border-b-0 last:pb-0"
              >
                <span className="text-[11px] font-semibold text-t-primary-dark tabular-nums shrink-0 pt-0.5 w-22">
                  {item.time}
                </span>
                <div>
                  <h4 className="font-serif text-base sm:text-lg font-semibold text-t-ink leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-xs font-medium text-t-ink-muted mt-0.5">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
