import React, { useRef, useState } from 'react';
import { Check, Copy, ExternalLink, RotateCcw, Send } from 'lucide-react';
import { DEFAULT_INVITATION_DATA } from '../data/defaultInvitation';
import { InvitationData } from '../types/invitation';
import { buildGuestInvitationUrl, getBabyDisplayName } from '../utils/storage';

interface GuestLinkGeneratorPanelProps {
  data: InvitationData;
  onChangeData: (next: InvitationData) => void;
  onNavigateToInvitation: (guestName?: string) => void;
}

const DEFAULT_GUEST_PRESETS = [
  'Tamu Undangan Tercinta',
  'Tamu Undangan & Keluarga',
  'Sahabat & Kerabat',
  'Keluarga Besar Tercinta',
];

const TEMPLATE_VARIABLES: Array<{ label: string; token: string }> = [
  { label: '+ Nama Tamu', token: '[NAMA_TAMU]' },
  { label: '+ Nama Bayi', token: '[NAMA_BAYI]' },
  { label: '+ Tanggal', token: '[TANGGAL_ACARA]' },
  { label: '+ Jam', token: '[WAKTU_ACARA]' },
  { label: '+ Lokasi', token: '[LOKASI_ACARA]' },
  { label: '+ Link', token: '[LINK_UNDANGAN]' },
  { label: '+ Orang Tua', token: '[NAMA_ORTU]' },
];

export const GuestLinkGeneratorPanel: React.FC<GuestLinkGeneratorPanelProps> = ({
  data,
  onChangeData,
  onNavigateToInvitation,
}) => {
  const [leftTab, setLeftTab] = useState<'guests' | 'template'>('guests');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const templateTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const guestBulkInput = data.shareTemplate.guestListText;
  const sessionInput = data.shareTemplate.sessionLabel;

  const guestList = guestBulkInput
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const resolvedDefaultGuest =
    data.shareTemplate.defaultGuestName.trim() || 'Tamu Undangan Tercinta';
  const universalUrl =
    typeof window !== 'undefined'
      ? buildGuestInvitationUrl('', sessionInput)
      : sessionInput.trim()
        ? `/?sesi=${encodeURIComponent(sessionInput.trim())}`
        : '/';

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const buildWaShareLink = (guestName: string, inviteUrl: string) => {
    const locationLabel = [data.event.venueName, data.event.address, data.event.city]
      .map((part) => part.trim().replace(/,+\s*$/, ''))
      .filter(Boolean)
      .join(', ');
    const babyDisplayName = getBabyDisplayName(data.baby);
    const babyNickname = data.baby.nickname.trim() || babyDisplayName;
    const parentsLabel = [
      data.parents.fatherName.trim() ? `Bapak ${data.parents.fatherName.trim()}` : '',
      data.parents.motherName.trim() ? `Ibu ${data.parents.motherName.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' & ');

    const filled = data.shareTemplate.whatsappMessage
      .replace(/\[NAMA_TAMU\]/g, guestName.trim())
      .replace(/\[NAMA_BAYI\]/g, babyDisplayName)
      .replace(/\[NAMA_PANGGILAN\]/g, babyNickname)
      .replace(/\[TANGGAL_ACARA\]/g, data.event.dateDisplay.trim())
      .replace(/\[WAKTU_ACARA\]/g, data.event.timeDisplay.trim())
      .replace(/\[LOKASI_ACARA\]/g, locationLabel)
      .replace(/\[LINK_UNDANGAN\]/g, inviteUrl)
      .replace(/\[NAMA_ORTU\]/g, parentsLabel);

    return `https://wa.me/?text=${encodeURIComponent(filled)}`;
  };

  const updateShareField = (
    patch: Partial<InvitationData['shareTemplate']>
  ) => {
    onChangeData({
      ...data,
      shareTemplate: {
        ...data.shareTemplate,
        ...patch,
      },
    });
  };

  const updateDefaultGuestName = (nextName: string) => {
    updateShareField({ defaultGuestName: nextName });
  };

  const updateWhatsappMessage = (nextMsg: string) => {
    updateShareField({ whatsappMessage: nextMsg });
  };

  const updateGuestListText = (nextList: string) => {
    updateShareField({ guestListText: nextList });
  };

  const updateSessionLabel = (nextSession: string) => {
    updateShareField({ sessionLabel: nextSession });
  };

  const insertPlaceholder = (token: string) => {
    const el = templateTextareaRef.current;
    const current = data.shareTemplate.whatsappMessage;
    const hasCursorPosition =
      el &&
      typeof el.selectionStart === 'number' &&
      (document.activeElement === el || el.selectionStart > 0 || el.selectionEnd > 0);

    if (!el || !hasCursorPosition) {
      updateWhatsappMessage(`${current}${current.endsWith(' ') || !current ? '' : ' '}${token}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd ?? start;
    const next = `${current.slice(0, start)}${token}${current.slice(end)}`;
    updateWhatsappMessage(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Compact Universal Link & Default Guest Name Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-slate-900">
              Link Umum (Universal)
            </h2>
            <p className="text-xs text-slate-500">
              Teks sapaan sampul saat link dibagikan tanpa nama per orang.
            </p>
          </div>

          <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void copyText(universalUrl, 'universal-invite')}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] sm:text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
            >
              {copiedId === 'universal-invite' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>Salin</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigateToInvitation()}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Lihat</span>
            </button>
            <a
              href={buildWaShareLink(resolvedDefaultGuest, universalUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Kirim WA</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pt-1">
          <div className="lg:col-span-6">
            <input
              type="text"
              value={data.shareTemplate.defaultGuestName}
              onChange={(e) => updateDefaultGuestName(e.target.value)}
              placeholder="Tamu Undangan Tercinta"
              aria-label="Teks nama tamu umum pada sampul"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-slate-400"
            />
          </div>
          <div className="lg:col-span-6 flex flex-wrap gap-1.5">
            {DEFAULT_GUEST_PRESETS.map((preset) => {
              const isActive = data.shareTemplate.defaultGuestName.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateDefaultGuestName(preset)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Clean 2-Column Per-Guest Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Card: Tabbed Daftar Tamu & Template Pesan */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 gap-1">
            <button
              type="button"
              onClick={() => setLeftTab('guests')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                leftTab === 'guests'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daftar Tamu
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('template')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                leftTab === 'template'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Template Pesan
            </button>
          </div>

          {leftTab === 'guests' ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Nama Tamu</label>
                  <span className="text-[11px] text-slate-400">1 baris = 1 tamu</span>
                </div>
                <textarea
                  rows={6}
                  value={guestBulkInput}
                  onChange={(e) => updateGuestListText(e.target.value)}
                  placeholder={'Bapak Ahmad Fauzi\nIbu Ratna Sari'}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sesi Acara <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={sessionInput}
                  onChange={(e) => updateSessionLabel(e.target.value)}
                  placeholder="Contoh: Sesi 1 (09.00 WIB)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Isi Pesan WhatsApp</label>
                <button
                  type="button"
                  onClick={() =>
                    updateWhatsappMessage(DEFAULT_INVITATION_DATA.shareTemplate.whatsappMessage)
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
              <textarea
                ref={templateTextareaRef}
                rows={8}
                value={data.shareTemplate.whatsappMessage}
                onChange={(e) => updateWhatsappMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs leading-relaxed focus:outline-none focus:border-slate-400"
              />
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_VARIABLES.map((v) => (
                  <button
                    key={v.token}
                    type="button"
                    onClick={() => insertPlaceholder(v.token)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 cursor-pointer"
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Card: Clean Actionable Guest List (No Ugly Raw URL Clutter!) */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-slate-900">
              Siap Dikirim
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
              {guestList.length} Tamu
            </span>
          </div>

          {guestList.length === 0 ? (
            <div className="py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              Isi nama tamu di kolom <strong>Daftar Tamu</strong> terlebih dahulu.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto pr-1">
              {guestList.map((guest, idx) => {
                const url = buildGuestInvitationUrl(guest, sessionInput);
                const waUrl = buildWaShareLink(guest, url);
                const copyKey = `guest-${idx}`;
                return (
                  <div
                    key={`${guest}-${idx}`}
                    className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">{guest}</p>
                      {sessionInput.trim() && (
                        <p className="text-[11px] font-medium text-emerald-700 truncate">
                          {sessionInput.trim()}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 sm:flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void copyText(url, copyKey)}
                        className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-2 sm:py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] sm:text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                      >
                        {copiedId === copyKey ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateToInvitation(guest)}
                        className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-2 sm:py-1.5 rounded-lg bg-slate-100 text-slate-800 text-[11px] sm:text-xs font-semibold hover:bg-slate-200 whitespace-nowrap cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>Lihat</span>
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] sm:text-xs font-semibold hover:bg-emerald-700 whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" />
                        <span>Kirim WA</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
