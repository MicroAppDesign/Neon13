export interface MessageData {
  id: string; // unique msg id
  t: number;  // timestamp
  u: string;  // user alias
  m: string;  // text message
}

const DB_NAME = 'NeonChatDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

// Wrapping IndexedDB into a Promise-based system adapter
export const getDB = (): Promise<IDBDatabase> => {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    // Need to avoid SSR execution (IndexedDB is browser only)
    if (typeof window === 'undefined') {
        return reject(new Error('IndexedDB is not available in SSR'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('messages')) {
        // Create an object store for messages with an index on 'shard_id' to mimic sharding
        const store = db.createObjectStore('messages', { keyPath: 'id' });
        store.createIndex('shard_id', 'shard_id', { unique: false });
        store.createIndex('t', 't', { unique: false });
      }
    };
  });

  return dbPromise;
};

// CRITICAL: APPEND-ONLY Philosophy.
// No 'put' mapped to update, no 'delete' function exported.
export const appendToShard = async (shardId: string, msg: MessageData): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve) => {
    const tx = db.transaction('messages', 'readwrite');
    const store = tx.objectStore('messages');

    // store.add will error natively if the key 'id' already exists (implements Append-only)
    const request = store.add({ ...msg, shard_id: shardId });

    request.onsuccess = () => resolve();
    request.onerror = () => {
      // If it exists, we silently ignore. What is written, remains. (Immutability check passed)
      resolve(); 
    };
  });
};

export const getMessagesFromShard = async (shardId: string): Promise<MessageData[]> => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('messages', 'readonly');
        const store = tx.objectStore('messages');
        const index = store.index('shard_id');
        const request = index.getAll(shardId);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};
