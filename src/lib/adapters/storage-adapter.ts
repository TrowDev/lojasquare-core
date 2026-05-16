/**
 * Storage Adapter - Abstraction for localStorage/sessionStorage
 * Allows the library to work in SSR and testing environments
 */

export interface StorageAdapter {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
    clear(): void;
}

/**
 * Browser Storage Adapter - Uses localStorage by default
 */
export class BrowserStorageAdapter implements StorageAdapter {
    constructor(private storage: Storage = localStorage) { }

    getItem(key: string): string | null {
        return this.storage.getItem(key);
    }

    setItem(key: string, value: string): void {
        this.storage.setItem(key, value);
    }

    removeItem(key: string): void {
        this.storage.removeItem(key);
    }

    clear(): void {
        this.storage.clear();
    }
}

/**
 * Memory Storage Adapter - For SSR and testing
 */
export class MemoryStorageAdapter implements StorageAdapter {
    private store = new Map<string, string>();

    getItem(key: string): string | null {
        return this.store.get(key) ?? null;
    }

    setItem(key: string, value: string): void {
        this.store.set(key, value);
    }

    removeItem(key: string): void {
        this.store.delete(key);
    }

    clear(): void {
        this.store.clear();
    }
}

// Global storage instance - auto-detect browser environment
let storageInstance: StorageAdapter | null = null;

/**
 * Initialize the storage adapter based on environment
 */
function initializeDefaultStorage(): StorageAdapter {
    // Check if we're in a browser environment with localStorage available
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        return new BrowserStorageAdapter();
    }
    return new MemoryStorageAdapter();
}

/**
 * Set the storage adapter to use
 */
export function setStorageAdapter(adapter: StorageAdapter): void {
    storageInstance = adapter;
}

/**
 * Get the current storage adapter
 */
export function getStorageAdapter(): StorageAdapter {
    if (!storageInstance) {
        storageInstance = initializeDefaultStorage();
    }
    return storageInstance;
}

