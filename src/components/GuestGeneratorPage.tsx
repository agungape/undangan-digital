import React, { useState } from 'react';
import { ExternalLink, Link2, Loader2, Lock, Save } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { SaveSyncStatus, ServerConnectionStatus } from '../utils/serverSync';
import { getBabyDisplayName } from '../utils/storage';
import { GuestLinkGeneratorPanel } from './GuestLinkGeneratorPanel';

interface GuestGeneratorPageProps {
  data: InvitationData;
  serverStatus: ServerConnectionStatus;
  saveSyncStatus: SaveSyncStatus;
  hasServerPin: boolean;
  onVerifyPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onSaveNow: () => Promise<boolean>;
  onChangeData: (next: InvitationData) => void;
  onNavigateToInvitation: (guestName?: string) => void;
}

export const GuestGeneratorPage: React.FC<GuestGeneratorPageProps> = ({
  data,
  serverStatus,
  saveSyncStatus,
  hasServerPin,
  onVerifyPin,
  onSaveNow,
  onChangeData,
  onNavigateToInvitation,
}) => {
  const [unlockedSession, setUnlockedSession] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinErrorMsg, setPinErrorMsg] = useState<string | null>(null);
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [isManualSaving, setIsManualSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const effectiveHasPin =
    serverStatus === 'connected' ? hasServerPin : Boolean(data.appearance.adminPin);

  if (serverStatus === 'checking') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-7 space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 mx-auto flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-xl font-semibold text-slate-900">
              Menghubungkan ke Server...
            </h1>
            <p className="text-xs text-slate-500">
              Memuat pengaturan tamu &amp; template pesan undangan.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (effectiveHasPin && !unlockedSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-7 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-semibold text-slate-900">
              Akses Generator Tamu
            </h1>
            <p className="text-xs text-slate-500">
              Masukkan PIN pemilik acara untuk mengelola daftar tamu &amp; template pesan.
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!pinInput.trim() || isVerifyingPin) return;
              setIsVerifyingPin(true);
              setPinErrorMsg(null);
              const res = await onVerifyPin(pinInput.trim());
              setIsVerifyingPin(false);
              if (res.ok) {
                setUnlockedSession(true);
                setPinErrorMsg(null);
              } else {
                setPinErrorMsg(res.error || 'PIN tidak sesuai. Coba lagi.');
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              inputMode="numeric"
              placeholder="Masukkan PIN"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinErrorMsg(null);
              }}
              className="w-full text-center tracking-[0.3em] font-mono rounded-xl border border-slate-200 px-4 py-3 text-base focus:outline-none focus:border-slate-400"
            />
            {pinErrorMsg && <p className="text-xs text-rose-600 font-medium">{pinErrorMsg}</p>}
            <button
              type="submit"
              disabled={isVerifyingPin}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {isVerifyingPin && <Loader2 className="w-4 h-4 animate-spin" />}
              Buka Generator Tamu
            </button>
          </form>
          <button
            type="button"
            onClick={() => onNavigateToInvitation()}
            className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
          >
            Kembali ke Undangan
          </button>
        </div>
      </div>
    );
  }

  const handleManualSave = async () => {
    setIsManualSaving(true);
    const ok = await onSaveNow();
    setIsManualSaving(false);
    setSavedNotice(ok ? 'Pengaturan tersimpan ke server.' : 'Tersimpan di browser ini.');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Link2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-base sm:text-lg font-bold text-slate-900 truncate">
                Sebar Undangan
              </h1>
              <p className="text-[11px] text-slate-500 truncate">{getBabyDisplayName(data.baby)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {serverStatus === 'connected' && (
              <button
                type="button"
                onClick={() => void handleManualSave()}
                disabled={isManualSaving}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {isManualSaving || saveSyncStatus === 'saving' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Simpan</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigateToInvitation()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Undangan</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4">
        {savedNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            {savedNotice}
          </div>
        )}

        <GuestLinkGeneratorPanel
          data={data}
          onChangeData={onChangeData}
          onNavigateToInvitation={onNavigateToInvitation}
        />
      </main>
    </div>
  );
};
