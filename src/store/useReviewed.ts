import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "counselor-review:reviewed";

/** Reviews belong to one week, so the list starts empty every Monday. */
interface SavedReviews {
  week: string;
  ids: string[];
}

const listeners = new Set<() => void>();

/** Used when the browser blocks storage, so ticking still works until reload. */
let fallback: string | null = null;

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(value: SavedReviews) {
  fallback = JSON.stringify(value);
  try {
    localStorage.setItem(STORAGE_KEY, fallback);
  } catch {
    // Storage is blocked or full. The fallback above keeps this visit working.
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

function parse(saved: string | null, week: string): string[] {
  if (!saved) return [];
  try {
    const reviews: SavedReviews = JSON.parse(saved);
    return reviews.week === week && Array.isArray(reviews.ids) ? reviews.ids : [];
  } catch {
    return [];
  }
}

function mondayOf(date: Date): string {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday).toDateString();
}

/** Which students the counselor has reviewed this week. */
export function useReviewed(today: Date) {
  const week = mondayOf(today);
  const saved = useSyncExternalStore(subscribe, read, () => null);
  const reviewed = useMemo(() => new Set(parse(saved, week)), [saved, week]);

  const toggle = useCallback(
    (id: string) => {
      const ids = parse(read(), week);
      write({ week, ids: ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id] });
    },
    [week],
  );

  return { reviewed, toggle };
}
