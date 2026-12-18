import React, { useEffect, useState } from 'react';
import { CalendarPlus, Download } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';

interface CountdownSectionProps {
  data: InvitationData;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'upcoming' | 'ongoing' | 'past';
}

function calculateRemaining(dateISO: string): TimeRemaining {
  const target = new Date(dateISO).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'upcoming' };
  }
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    if (Math.abs(diff) <= 5 * 60 * 60 * 1000) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'ongoing' };
    }
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'past' };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, status: 'upcoming' };
}

export const CountdownSection: React.FC<CountdownSectionProps> = ({ data }) => {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calculateRemaining(data.event.dateISO)
  );

  useEffect(() => {
    setRemaining(calculateRemaining(data.event.dateISO));
    const timer = window.setInterval(() => {
      setRemaining(calculateRemaining(data.event.dateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data.event.dateISO]);

  const blocks = [
    { label: 'Hari', value: remaining.days },
    { label: 'Jam', value: remaining.hours },
    { label: 'Menit', value: remaining.minutes },
    { label: 'Detik', value: remaining.seconds },
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Editorial Hairline Typographic Countdown (Zero Circles!) */}
      <div className="inline-flex items-center justify-center gap-4 sm:gap-7">
        {blocks.map((item, idx) => (
          <React.Fragment key={item.label}>
            <div className="flex flex-col items-center min-w-[44px] sm:min-w-[54px]">
              <span className="font-serif text-2xl sm:text-4xl font-semibold text-t-ink tabular-nums leading-none">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-semibold text-t-ink-muted mt-1">
                {item.label}
              </span>
            </div>
            {idx < blocks.length - 1 && (
              <span className="h-7 w-px bg-t-accent/35" aria-hidden="true" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Minimal Inline Calendar Actions */}
      <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-t-primary-dark">
        <a
          href={buildGoogleCalendarUrl(data)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 hover:text-t-ink transition underline underline-offset-4 decoration-t-accent/50"
        >
          <CalendarPlus className="w-3.5 h-3.5 text-t-accent-dark" />
          Google Calendar
        </a>
        <span className="text-t-accent/50" aria-hidden="true">
          ·
        </span>
        <button
          type="button"
          onClick={() => downloadIcsFile(data)}
          className="inline-flex items-center gap-1.5 hover:text-t-ink transition underline underline-offset-4 decoration-t-accent/50 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-t-accent-dark" />
          Unduh .ics
        </button>
      </div>
    </div>
  );
};
