const memoryStore = new Map<string, string>();

export function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) {
      return JSON.parse(raw) as T;
    }
    const mem = memoryStore.get(key);
    if (mem !== undefined) {
      return JSON.parse(mem) as T;
    }
    return fallback;
  } catch {
    const mem = memoryStore.get(key);
    if (mem !== undefined) {
      try {
        return JSON.parse(mem) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

export function safeSet<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  memoryStore.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Fallback already stored in memoryStore
  }
}
