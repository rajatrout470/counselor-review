import { useSyncExternalStore } from "react";

// A cookie rather than an account setting, so it also works for guests.
const COOKIE = "intro=done";
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

/** Whether to explain the app on the Overview. True until the counselor closes it. */
export function useShowIntro(): boolean {
  return useSyncExternalStore(subscribe, () => !document.cookie.split("; ").includes(COOKIE), () => false);
}

export function closeIntro() {
  document.cookie = `${COOKIE}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((notify) => notify());
}
