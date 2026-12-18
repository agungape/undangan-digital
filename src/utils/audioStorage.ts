// Lightweight IndexedDB storage for custom uploaded MP3/audio files
// so owners can upload audio files directly without hitting localStorage's 5MB limit.

const DB_NAME = 'aqiqah_audio_db_v1';
const STORE_NAME = 'audio_files';
const CUSTOM_AUDIO_KEY = 'owner_custom_audio';

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveUploadedAudioFile(file: File): Promise<{ name: string; size: number }> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ blob: file, name: file.name, type: file.type, size: file.size }, CUSTOM_AUDIO_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve({ name: file.name, size: file.size });
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save audio'));
    };
  });
}

export async function loadUploadedAudioUrl(): Promise<{ url: string; name: string } | null> {
  try {
    const db = await openAudioDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CUSTOM_AUDIO_KEY);
      req.onsuccess = () => {
        db.close();
        const result = req.result as { blob?: Blob; name?: string } | undefined;
        if (result && result.blob) {
          resolve({
            url: URL.createObjectURL(result.blob),
            name: result.name || 'Audio Unggahan',
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function clearUploadedAudioFile(): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(CUSTOM_AUDIO_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore
  }
}
