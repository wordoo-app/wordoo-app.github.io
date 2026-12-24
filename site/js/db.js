// A very small IndexedDB helper. "entries" holds words and sentences,
// "settings" holds everything else (Gemini key, streak, last tag).
let opening;

function open() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('wordoo', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('entries', { keyPath: 'id' });
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening;
}

async function run(store, mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = work(tx.objectStore(store));
    tx.oncomplete = () => resolve(request?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const allEntries = () => run('entries', 'readonly', (s) => s.getAll());
export const putEntries = (list) => run('entries', 'readwrite', (s) => { list.forEach((entry) => s.put(entry)); });
export const deleteEntry = (id) => run('entries', 'readwrite', (s) => s.delete(id));
export const getSetting = (key) => run('settings', 'readonly', (s) => s.get(key));
export const setSetting = (key, value) => run('settings', 'readwrite', (s) => s.put(value, key));
export const deleteSetting = (key) => run('settings', 'readwrite', (s) => s.delete(key));
