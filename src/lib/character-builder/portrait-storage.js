const storeName = 'portraits';
let database;

function openDatabase() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('dh-rebirth-character-builder', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

async function useStore(mode, operation) {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const request = operation(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } catch {
    // The current preview and YAML remain usable if browser storage is unavailable.
  }
}

export async function readStoredPortrait(key, reference) {
  if (!key) return;
  const portrait = await useStore('readonly', (store) => store.get(key));
  if (portrait?.reference === reference) return portrait.file;
}

export function storePortrait(key, reference, file) {
  return useStore('readwrite', (store) => store.put({ reference, file }, key));
}

export function removeStoredPortrait(key) {
  return useStore('readwrite', (store) => store.delete(key));
}
