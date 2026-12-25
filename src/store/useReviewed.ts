import { useCallback, useMemo, useSyncExternalStore } from "react";
import { createBrowserStorage } from "./browserStorage";

/** Reviews belong to one week, so the list starts empty every Monday. */
interface SavedReviews {
  week: string;
  ids: string[];
}

const storage = createBrowserStorage("counselor-review:reviewed");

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

export function clearReviewed() {
  storage.write(null);
}

/** Which students the counselor has reviewed this week. */
export function useReviewed(today: Date) {
  const week = mondayOf(today);
  const saved = useSyncExternalStore(storage.subscribe, storage.read, () => null);
  const reviewed = useMemo(() => new Set(parse(saved, week)), [saved, week]);

  const setReviewed = useCallback(
    (ids: string[], isReviewed: boolean) => {
      const others = parse(storage.read(), week).filter((id) => !ids.includes(id));
      const reviews: SavedReviews = { week, ids: isReviewed ? [...others, ...ids] : others };
      storage.write(JSON.stringify(reviews));
    },
    [week],
  );

  return { reviewed, setReviewed };
}
