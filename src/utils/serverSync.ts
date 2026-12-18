import { DEFAULT_AAMIIN_COUNT, normalizeInvitationData } from './storage';
import { InvitationData, RsvpWish } from '../types/invitation';

const API_BASE = (
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE || '/api'
).replace(/\/+$/, '');

export type ServerConnectionStatus = 'checking' | 'connected' | 'unconfigured' | 'local';
export type SaveSyncStatus = 'idle' | 'saving' | 'saved' | 'local' | 'error';

export interface ServerStateResult {
  status: ServerConnectionStatus;
  hasServerData: boolean;
  hasAdminPin: boolean;
  data: InvitationData | null;
  wishes: RsvpWish[];
  aamiinCount: number | null;
  aamiinInitialized: boolean;
  updatedAt: string | null;
  error?: string;
}

interface ParsedApiResponse<T> {
  ok: boolean;
  httpStatus: number;
  offline: boolean;
  unconfigured: boolean;
  unauthorized: boolean;
  payload: T | null;
  error?: string;
}

async function parseApiResponse<T extends { ok?: boolean; code?: string; error?: string }>(
  res: Response
): Promise<ParsedApiResponse<T>> {
  const httpStatus = res.status;
  let text = '';
  try {
    text = await res.text();
  } catch {
    return {
      ok: false,
      httpStatus,
      offline: true,
      unconfigured: false,
      unauthorized: false,
      payload: null,
      error: 'Gagal membaca respons server.',
    };
  }

  const trimmed = text.trim();
  // Pada Vite dev server tanpa PHP runtime, fetch ke .php akan mengembalikan source code "<?php..."
  if (!trimmed || trimmed.startsWith('<?php') || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    return {
      ok: false,
      httpStatus,
      offline: true,
      unconfigured: false,
      unauthorized: false,
      payload: null,
      error: 'Backend PHP tidak aktif di environment ini (mode lokal browser).',
    };
  }

  let parsed: T;
  try {
    parsed = JSON.parse(trimmed) as T;
  } catch {
    return {
      ok: false,
      httpStatus,
      offline: true,
      unconfigured: false,
      unauthorized: false,
      payload: null,
      error: 'Respons server bukan format JSON valid.',
    };
  }

  const unconfigured =
    parsed.code === 'CONFIG_MISSING' ||
    parsed.code === 'CONFIG_INVALID' ||
    parsed.code === 'DB_CONNECTION_FAILED' ||
    httpStatus === 503;

  const unauthorized = httpStatus === 401 || parsed.code === 'UNAUTHORIZED';

  return {
    ok: res.ok && parsed.ok !== false,
    httpStatus,
    offline: false,
    unconfigured,
    unauthorized,
    payload: parsed,
    error: parsed.error,
  };
}

function buildHeaders(adminPin?: string, withJsonContentType = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (withJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  if (adminPin && adminPin.trim()) {
    headers['X-Admin-Pin'] = adminPin.trim();
  }
  return headers;
}

export async function fetchServerState(): Promise<ServerStateResult> {
  try {
    const res = await fetch(`${API_BASE}/state.php?_t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
    });
    const parsed = await parseApiResponse<{
      ok?: boolean;
      configured?: boolean;
      hasServerData?: boolean;
      hasAdminPin?: boolean;
      data?: Partial<InvitationData> | null;
      wishes?: RsvpWish[];
      aamiinCount?: number;
      aamiinInitialized?: boolean;
      updatedAt?: string | null;
      code?: string;
      error?: string;
    }>(res);

    if (parsed.offline) {
      return {
        status: 'local',
        hasServerData: false,
        hasAdminPin: false,
        data: null,
        wishes: [],
        aamiinCount: null,
        aamiinInitialized: false,
        updatedAt: null,
        error: parsed.error,
      };
    }

    if (parsed.unconfigured || !parsed.ok || !parsed.payload) {
      return {
        status: 'unconfigured',
        hasServerData: false,
        hasAdminPin: false,
        data: null,
        wishes: [],
        aamiinCount: null,
        aamiinInitialized: false,
        updatedAt: null,
        error: parsed.error || 'Database Hostinger belum dikonfigurasi.',
      };
    }

    const p = parsed.payload;
    const normalizedData =
      p.hasServerData && p.data ? normalizeInvitationData(p.data, { fromServer: true }) : null;

    return {
      status: 'connected',
      hasServerData: Boolean(p.hasServerData && normalizedData),
      hasAdminPin: Boolean(p.hasAdminPin),
      data: normalizedData,
      wishes: Array.isArray(p.wishes) ? p.wishes : [],
      aamiinCount: typeof p.aamiinCount === 'number' ? p.aamiinCount : DEFAULT_AAMIIN_COUNT,
      aamiinInitialized: Boolean(p.aamiinInitialized),
      updatedAt: p.updatedAt ?? null,
    };
  } catch {
    return {
      status: 'local',
      hasServerData: false,
      hasAdminPin: false,
      data: null,
      wishes: [],
      aamiinCount: null,
      aamiinInitialized: false,
      updatedAt: null,
      error: 'Server tidak terjangkau.',
    };
  }
}

export async function verifyServerPin(pin: string): Promise<{
  ok: boolean;
  valid: boolean;
  hasAdminPin: boolean;
  offline: boolean;
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/verify-pin.php`, {
      method: 'POST',
      headers: buildHeaders(pin, true),
      body: JSON.stringify({ pin, _adminPin: pin }),
    });
    const parsed = await parseApiResponse<{
      ok?: boolean;
      valid?: boolean;
      hasAdminPin?: boolean;
      code?: string;
      error?: string;
    }>(res);

    if (parsed.offline || parsed.unconfigured) {
      return {
        ok: false,
        valid: false,
        hasAdminPin: false,
        offline: true,
        error: parsed.error,
      };
    }

    return {
      ok: Boolean(parsed.ok && parsed.payload?.valid),
      valid: Boolean(parsed.payload?.valid),
      hasAdminPin: Boolean(parsed.payload?.hasAdminPin),
      offline: false,
      error: parsed.error,
    };
  } catch {
    return {
      ok: false,
      valid: false,
      hasAdminPin: false,
      offline: true,
      error: 'Gagal menghubungi server verifikasi PIN.',
    };
  }
}

export async function saveServerSettings(options: {
  data: InvitationData;
  adminPin?: string;
  pinAction?: 'keep' | 'set' | 'clear';
  newPin?: string;
  seedAamiin?: number;
}): Promise<{
  ok: boolean;
  offline: boolean;
  unauthorized: boolean;
  hasAdminPin?: boolean;
  updatedAt?: string;
  error?: string;
}> {
  try {
    const cleanData: InvitationData = {
      ...options.data,
      appearance: {
        ...options.data.appearance,
        adminPin: '',
      },
    };

    const res = await fetch(`${API_BASE}/settings.php`, {
      method: 'POST',
      headers: buildHeaders(options.adminPin, true),
      body: JSON.stringify({
        data: cleanData,
        pinAction: options.pinAction ?? 'keep',
        newPin: options.newPin ?? '',
        seedAamiin: options.seedAamiin,
        _adminPin: options.adminPin ?? '',
      }),
    });

    const parsed = await parseApiResponse<{
      ok?: boolean;
      hasAdminPin?: boolean;
      updatedAt?: string;
      code?: string;
      error?: string;
    }>(res);

    return {
      ok: parsed.ok,
      offline: parsed.offline || parsed.unconfigured,
      unauthorized: parsed.unauthorized,
      hasAdminPin: parsed.payload?.hasAdminPin,
      updatedAt: parsed.payload?.updatedAt,
      error: parsed.error,
    };
  } catch {
    return {
      ok: false,
      offline: true,
      unauthorized: false,
      error: 'Gagal terhubung ke server.',
    };
  }
}

export async function submitServerWish(wish: RsvpWish): Promise<{
  ok: boolean;
  offline: boolean;
  wishes?: RsvpWish[];
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/wishes.php`, {
      method: 'POST',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify({
        action: 'create',
        ...wish,
      }),
    });

    const parsed = await parseApiResponse<{
      ok?: boolean;
      wishes?: RsvpWish[];
      code?: string;
      error?: string;
    }>(res);

    return {
      ok: parsed.ok,
      offline: parsed.offline || parsed.unconfigured,
      wishes: parsed.payload?.wishes,
      error: parsed.error,
    };
  } catch {
    return { ok: false, offline: true, error: 'Gagal mengirim ucapan ke server.' };
  }
}

export async function deleteServerWish(
  id: string,
  adminPin?: string
): Promise<{
  ok: boolean;
  offline: boolean;
  unauthorized: boolean;
  wishes?: RsvpWish[];
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/wishes.php`, {
      method: 'POST',
      headers: buildHeaders(adminPin, true),
      body: JSON.stringify({
        action: 'delete',
        id,
        _adminPin: adminPin ?? '',
      }),
    });

    const parsed = await parseApiResponse<{
      ok?: boolean;
      wishes?: RsvpWish[];
      code?: string;
      error?: string;
    }>(res);

    return {
      ok: parsed.ok,
      offline: parsed.offline || parsed.unconfigured,
      unauthorized: parsed.unauthorized,
      wishes: parsed.payload?.wishes,
      error: parsed.error,
    };
  } catch {
    return {
      ok: false,
      offline: true,
      unauthorized: false,
      error: 'Gagal menghapus ucapan di server.',
    };
  }
}

export async function resetServerWishes(
  seedWishes: RsvpWish[],
  adminPin?: string
): Promise<{
  ok: boolean;
  offline: boolean;
  unauthorized: boolean;
  wishes?: RsvpWish[];
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/wishes.php`, {
      method: 'POST',
      headers: buildHeaders(adminPin, true),
      body: JSON.stringify({
        action: 'reset',
        wishes: seedWishes,
        _adminPin: adminPin ?? '',
      }),
    });

    const parsed = await parseApiResponse<{
      ok?: boolean;
      wishes?: RsvpWish[];
      code?: string;
      error?: string;
    }>(res);

    return {
      ok: parsed.ok,
      offline: parsed.offline || parsed.unconfigured,
      unauthorized: parsed.unauthorized,
      wishes: parsed.payload?.wishes,
      error: parsed.error,
    };
  } catch {
    return {
      ok: false,
      offline: true,
      unauthorized: false,
      error: 'Gagal mereset ucapan di server.',
    };
  }
}

export async function incrementServerAamiin(seed?: number): Promise<{
  ok: boolean;
  offline: boolean;
  aamiinCount?: number;
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/aamiin.php`, {
      method: 'POST',
      headers: buildHeaders(undefined, true),
      body: JSON.stringify({ seed }),
    });

    const parsed = await parseApiResponse<{
      ok?: boolean;
      aamiinCount?: number;
      code?: string;
      error?: string;
    }>(res);

    return {
      ok: parsed.ok,
      offline: parsed.offline || parsed.unconfigured,
      aamiinCount: parsed.payload?.aamiinCount,
      error: parsed.error,
    };
  } catch {
    return {
      ok: false,
      offline: true,
      error: 'Gagal mencatat Aamiin ke server.',
    };
  }
}

export async function uploadServerMedia(options: {
  file: File | Blob;
  kind: 'image' | 'audio';
  fileName: string;
  adminPin?: string;
}): Promise<{
  ok: boolean;
  offline: boolean;
  unauthorized: boolean;
  url?: string;
  fileName?: string;
  error?: string;
}> {
  try {
    const formData = new FormData();
    formData.append('file', options.file, options.fileName);
    formData.append('kind', options.kind);
    if (options.adminPin && options.adminPin.trim()) {
      formData.append('_adminPin', options.adminPin.trim());
    }

    const res = await fetch(`${API_BASE}/upload.php`, {
      method: 'POST',
      headers: buildHeaders(options.adminPin, false),
      body: formData,
    });

    const parsed = await parseApiResponse<{
      ok?: boolean;
      url?: string;
      fileName?: string;
      code?: string;
      error?: string;
    }>(res);

    return {
      ok: parsed.ok,
      offline: parsed.offline || parsed.unconfigured,
      unauthorized: parsed.unauthorized,
      url: parsed.payload?.url,
      fileName: parsed.payload?.fileName,
      error: parsed.error,
    };
  } catch {
    return {
      ok: false,
      offline: true,
      unauthorized: false,
      error: 'Gagal mengunggah file ke server.',
    };
  }
}
