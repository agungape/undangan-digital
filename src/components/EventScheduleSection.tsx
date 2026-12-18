import React, { useState } from 'react';
import { Check, Clock, Copy, MapPin, Navigation, Shirt } from 'lucide-react';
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

      {/* Single Clean Luxury Silk Sheet (No Double Inner Border!) */}
      <div className="scroll-stagger editorial-sheet rounded-[24px] sm:rounded-[28px] px-5 py-4.5 sm:px-10 sm:py-8 max-w-xl w-full mx-auto">
        {resolvedTab === 'info' && (
          <div className="text-center space-y-4">
            <div className="ink-seq-1 space-y-1">
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-t-ink">
                {data.event.dateDisplay}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-t-accent-dark">
                <span>{data.event.hijriDateDisplay}</span>
                <span className="text-t-accent/50">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-t-primary-dark">
                  <Clock className="w-3.5 h-3.5" />
                  {data.event.timeDisplay}
                </span>
              </div>
            </div>

            <div className="hairline-divider max-w-[200px] mx-auto" />

            <div className="ink-seq-2 space-y-1.5">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-t-ink">
                {data.event.venueName}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-t-ink-soft max-w-md mx-auto flex items-start justify-center gap-1.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-t-accent-dark shrink-0 mt-0.5" />
                <span>{formattedAddress}</span>
              </p>
              {data.event.dressCode && (
                <p className="pt-1 text-[11px] font-medium text-t-ink-muted inline-flex items-center justify-center gap-1.5">
                  <Shirt className="w-3.5 h-3.5 text-t-accent-dark" />
                  <span>
                    Dress Code: <strong className="text-t-ink">{data.event.dressCode}</strong>
                  </span>
                </p>
              )}
            </div>

            <div className="ink-seq-3 flex flex-wrap justify-center gap-3 pt-1">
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
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-t-accent-dark" />
                    Salin Alamat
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
