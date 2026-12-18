import { InvitationData } from '../types/invitation';

function formatIcsDateUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function getEventDateRange(data: InvitationData): { start: Date; end: Date } {
  const parsedStart = new Date(data.event.dateISO);
  const start = Number.isNaN(parsedStart.getTime())
    ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    : parsedStart;

  // Parse endTimeLabel like "13:00" or "13.00", fallback +4 hours
  const match = data.event.endTimeLabel.match(/(\d{1,2})[:.](\d{2})/);
  const end = new Date(start.getTime());
  if (match) {
    const endHour = Number(match[1]);
    const endMin = Number(match[2]);
    end.setHours(endHour, endMin, 0, 0);
    if (end <= start) {
      end.setTime(start.getTime() + 4 * 60 * 60 * 1000);
    }
  } else {
    end.setTime(start.getTime() + 4 * 60 * 60 * 1000);
  }

  return { start, end };
}

function formatEventLocation(data: InvitationData): string {
  return [data.event.venueName, data.event.address, data.event.city]
    .map((part) => part.trim().replace(/,+\s*$/, ''))
    .filter(Boolean)
    .join(', ');
}

export function buildGoogleCalendarUrl(data: InvitationData): string {
  const { start, end } = getEventDateRange(data);
  const title = `${data.event.title} ${data.baby.fullName}`;
  const location = formatEventLocation(data);
  const details = [
    data.event.subtitle,
    `Putri tercinta dari Bapak ${data.parents.fatherName} & Ibu ${data.parents.motherName}.`,
    data.event.dressCode ? `Dress Code: ${data.event.dressCode}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatIcsDateUtc(start)}/${formatIcsDateUtc(end)}`,
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(data: InvitationData): void {
  const { start, end } = getEventDateRange(data);
  const title = `${data.event.title} ${data.baby.fullName}`;
  const location = formatEventLocation(data);
  const description = `${data.event.subtitle} — Putri tercinta Bapak ${data.parents.fatherName} & Ibu ${data.parents.motherName}`;

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Undangan Digital Aqiqah//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:aqiqah-${Date.now()}@undangan-digital`,
    `DTSTAMP:${formatIcsDateUtc(new Date())}`,
    `DTSTART:${formatIcsDateUtc(start)}`,
    `DTEND:${formatIcsDateUtc(end)}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `LOCATION:${escapeText(location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  const safeSlug = data.baby.nickname.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'aqiqah';
  link.download = `undangan-aqiqah-${safeSlug}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
