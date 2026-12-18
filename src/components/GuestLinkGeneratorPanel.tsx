import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { DEFAULT_INVITATION_DATA } from '../data/defaultInvitation';
import { InvitationData } from '../types/invitation';
import { buildGuestInvitationUrl } from '../utils/storage';

interface GuestLinkGeneratorPanelProps {
  data: InvitationData;
  onChangeData: (next: InvitationData) => void;
  onNavigateToInvitation: (guestName?: string) => void;
}

const DEFAULT_GUEST_PRESETS = [
  'Tamu Undangan Tercinta',
  'Tamu Undangan & Keluarga',
  'Sahabat, Rekan & Keluarga',
  'Keluarga Besar Tercinta',
];

const TEMPLATE_VARIABLES = [
  '[NAMA_TAMU]',
  '[NAMA_BAYI]',
  '[TANGGAL_ACARA]',
  '[WAKTU_ACARA]',
  '[LOKASI_ACARA]',
  '[LINK_UNDANGAN]',
  '[NAMA_ORTU]',
];

export const GuestLinkGeneratorPanel: React.FC<GuestLinkGeneratorPanelProps> = ({
  data,
  onChangeData,
  onNavigateToInvitation,
}) => {
  const [guestBulkInput, setGuestBulkInput] = useState(
    'Bapak Ahmad Fauzi & Keluarga\nIbu Ratna Sari\nSahabat Kampus & Pasangan'
  );
  const [sessionInput, setSessionInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const templateTextareaRef = useRef<HTMLTextAreaElement | null>(null);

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
    const filled = data.shareTemplate.whatsappMessage
      .replace(/\[NAMA_TAMU\]/g, guestName)
      .replace(/\[NAMA_BAYI\]/g, data.baby.fullName)
      .replace(/\[TANGGAL_ACARA\]/g, data.event.dateDisplay)
      .replace(/\[WAKTU_ACARA\]/g, data.event.timeDisplay)
      .replace(/\[LOKASI_ACARA\]/g, `${data.event.venueName}, ${data.event.address}`)
      .replace(/\[LINK_UNDANGAN\]/g, inviteUrl)
      .replace(/\[NAMA_ORTU\]/g, `Bapak ${data.parents.fatherName} & Ibu ${data.parents.motherName}`);

    return `https://wa.me/?text=${encodeURIComponent(filled)}`;
  };

  const updateDefaultGuestName = (nextName: string) => {
    onChangeData({
      ...data,
      shareTemplate: {
        ...data.shareTemplate,
        defaultGuestName: nextName,
      },
    });
  };

  const updateWhatsappMessage = (nextMsg: string) => {
    onChangeData({
      ...data,
      shareTemplate: {
        ...data.shareTemplate,
        whatsappMessage: nextMsg,
      },
    });
  };

  const insertPlaceholder = (token: string) => {
    const el = templateTextareaRef.current;
    const current = data.shareTemplate.whatsappMessage;
    if (!el || typeof el.selectionStart !== 'number') {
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
    <div className="space-y-6">
      {/* Form Dinamis Nama Tamu Default ("Tamu Undangan Tercinta") + Link Universal */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              Nama Tamu Bawaan (Link Umum Tanpa <code>?to=</code>)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Mengubah teks default di sampul undangan (sebelumnya &ldquo;Tamu Undangan
              Tercinta&rdquo;) saat Anda membagikan link utama secara universal tanpa nama tamu
              khusus.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teks Nama Tamu Umum pada Sampul
              </label>
              <input
                type="text"
                value={data.shareTemplate.defaultGuestName}
                onChange={(e) => updateDefaultGuestName(e.target.value)}
                placeholder="Tamu Undangan Tercinta"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-500">Pilihan Cepat:</p>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_GUEST_PRESETS.map((preset) => {
                  const isActive = data.shareTemplate.defaultGuestName.trim() === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateDefaultGuestName(preset)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void copyText(universalUrl, 'universal-invite')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                {copiedId === 'universal-invite' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Link Umum Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Salin Link Umum
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigateToInvitation()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Uji Link Umum
              </button>
              <a
                href={buildWaShareLink(resolvedDefaultGuest, universalUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                <Send className="w-3.5 h-3.5" /> Kirim Broadcast WA
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-center text-center space-y-2">
            <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-slate-400">
              Pratinjau Kartu Sampul (Link Umum)
            </p>
            <div className="mx-auto w-full max-w-[290px] rounded-2xl border border-amber-300/70 bg-white px-5 py-4 shadow-2xs space-y-1.5">
              <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400 font-semibold">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="font-serif text-lg font-semibold text-slate-900 break-words leading-snug">
                {resolvedDefaultGuest}
              </p>
              {sessionInput.trim() && (
                <p className="text-[11px] font-semibold text-emerald-700">{sessionInput.trim()}</p>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-500 truncate px-2">{universalUrl}</p>
          </div>
        </div>
      </section>

      {/* Generator Link Tamu Personal + Template Pesan WhatsApp */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-700" />
            Generator Link Tamu (<code>?to=...</code>)
          </h2>
          <p className="text-xs text-slate-500">
            Masukkan daftar nama tamu (1 baris per tamu) untuk membuat tautan undangan khusus
            beserta tombol kirim langsung via WhatsApp.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Daftar Nama Tamu
            </label>
            <textarea
              rows={5}
              value={guestBulkInput}
              onChange={(e) => setGuestBulkInput(e.target.value)}
              placeholder={'Bapak Ahmad Fauzi & Keluarga\nIbu Ratna Sari'}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Label Sesi (Opsional)
            </label>
            <input
              type="text"
              value={sessionInput}
              onChange={(e) => setSessionInput(e.target.value)}
              placeholder="Kosongkan jika sama untuk semua tamu"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <MessageSquareText className="w-3.5 h-3.5 text-slate-500" />
                Template Pesan WhatsApp
              </label>
              <button
                type="button"
                onClick={() =>
                  updateWhatsappMessage(DEFAULT_INVITATION_DATA.shareTemplate.whatsappMessage)
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset Bawaan
              </button>
            </div>
            <textarea
              ref={templateTextareaRef}
              rows={8}
              value={data.shareTemplate.whatsappMessage}
              onChange={(e) => updateWhatsappMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-mono leading-relaxed"
            />
            <div className="space-y-1">
              <p className="text-[11px] text-slate-500">Klik variabel untuk sisipkan ke pesan:</p>
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_VARIABLES.map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() => insertPlaceholder(token)}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[10px] font-mono font-semibold text-slate-700 cursor-pointer"
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-slate-900">
            Tautan Siap Sebar ({guestList.length} Tamu)
          </h2>
          {guestList.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              Ketik minimal satu nama tamu di kolom <strong>Daftar Nama Tamu</strong> untuk membuat
              tautan personal.
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {guestList.map((guest, idx) => {
                const url = buildGuestInvitationUrl(guest, sessionInput);
                const waUrl = buildWaShareLink(guest, url);
                const copyKey = `guest-${idx}`;
                return (
                  <div
                    key={`${guest}-${idx}`}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">{guest}</p>
                      <p className="text-xs text-slate-500 truncate font-mono mt-0.5">{url}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void copyText(url, copyKey)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                      >
                        {copiedId === copyKey ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Salin Link
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateToInvitation(guest)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-300 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Uji Tamu
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        <Send className="w-3.5 h-3.5" /> WhatsApp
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
