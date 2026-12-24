import { useMemo, useSyncExternalStore } from "react";

/** Checks again when the counselor comes back to a tab left open overnight. */
function subscribe(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** Rounded down to the hour, so the value only changes when it matters. */
function currentHour(): number {
  return new Date().setMinutes(0, 0, 0);
}

/**
 * The visitor's own date and hour. It is null on the server and for the first
 * render, because the server can't know what day it is where the visitor is.
 */
export function useNow(): Date | null {
  const hour = useSyncExternalStore(subscribe, currentHour, () => null);
  return useMemo(() => (hour === null ? null : new Date(hour)), [hour]);
}
