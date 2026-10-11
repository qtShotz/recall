/**
 * Thin key-value adapter over localStorage. The only place in the app that
 * touches `window.localStorage`. Falls back to memory when storage is
 * unavailable (SSR, private mode, tests).
 */
export interface KeyValueStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export class MemoryStorage implements KeyValueStorage {
  private map = new Map<string, string>();
  get(key: string) {
    return this.map.get(key) ?? null;
  }
  set(key: string, value: string) {
    this.map.set(key, value);
  }
  remove(key: string) {
    this.map.delete(key);
  }
}

export class BrowserStorage implements KeyValueStorage {
  get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Quota exceeded or blocked: data stays in memory for this session.
    }
  }
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
}

export function defaultStorage(): KeyValueStorage {
  return typeof window !== "undefined" && "localStorage" in window
    ? new BrowserStorage()
    : new MemoryStorage();
}
