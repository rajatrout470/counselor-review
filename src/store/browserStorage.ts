/**
 * One saved value in localStorage, in the shape React's useSyncExternalStore
 * needs. If the browser blocks storage, the value lasts until the page reloads.
 */
export function createBrowserStorage(key: string) {
  const listeners = new Set<() => void>();
  let fallback: string | null = null;

  function read(): string | null {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  }

  /** Saves the text, or clears it when given null. */
  function write(text: string | null) {
    fallback = text;
    try {
      if (text === null) localStorage.removeItem(key);
      else localStorage.setItem(key, text);
    } catch {
      // Storage is blocked or full. The fallback keeps this visit working.
    }
    listeners.forEach((notify) => notify());
  }

  function subscribe(onChange: () => void) {
    listeners.add(onChange);
    window.addEventListener("storage", onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onChange);
    };
  }

  return { read, write, subscribe };
}
