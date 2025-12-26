
const DB_NAME = 'GTM_Studio_DB';
const DB_VERSION = 1;
const STORE_NAME = 'project_state';

/**
 * IndexedDB Wrapper Class
 * Provides a Promise-based API for interactions with the browser's IndexedDB.
 */
class IndexedDBService {
  private db: IDBDatabase | null = null;
  private openRequest: IDBOpenDBRequest | null = null;

  /**
   * Opens the database connection.
   */
  async init(): Promise<void> {
    if (this.db) return Promise.resolve();

    return new Promise((resolve, reject) => {
      this.openRequest = indexedDB.open(DB_NAME, DB_VERSION);

      this.openRequest.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      this.openRequest.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve();
      };

      this.openRequest.onerror = (event) => {
        console.error("IndexedDB error:", (event.target as IDBOpenDBRequest).error);
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  }

  /**
   * Retrieves a value by key.
   */
  async get<T>(key: string): Promise<T | null> {
    await this.init();
    return new Promise((resolve, reject) => {
      if (!this.db) return reject("Database not initialized");
      
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result as T || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Saves a value by key.
   */
  async set(key: string, value: any): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      if (!this.db) return reject("Database not initialized");

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(value, key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Deletes a value by key.
   */
  async delete(key: string): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
      if (!this.db) return reject("Database not initialized");

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Clears the entire store.
   */
  async clear(): Promise<void> {
    await this.init();
    return new Promise((resolve, reject) => {
        if (!this.db) return reject("Database not initialized");
        const transaction = this.db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
  }
}

export const db = new IndexedDBService();
