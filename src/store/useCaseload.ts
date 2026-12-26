import { useEffect, useMemo, useSyncExternalStore } from "react";
import { buildCaseload } from "@/logic/caseload";
import { toIsoDate } from "@/logic/dates";
import { getState, load, subscribe } from "./caseloadStore";

/** Clears what the first version of the app saved in the browser. Nothing reads it now. */
function deleteOldBrowserData() {
  try {
    localStorage.removeItem("counselor-review:students");
    localStorage.removeItem("counselor-review:reviewed");
  } catch {
    // Storage is blocked, so nothing was saved there either.
  }
}

/** Everything a screen needs. Refreshes when the counselor comes back to the tab. */
export function useCaseload(now: Date) {
  const today = toIsoDate(now);
  const state = useSyncExternalStore(subscribe, getState, getState);

  useEffect(deleteOldBrowserData, []);

  useEffect(() => {
    void load(today);
    const refresh = () => {
      if (document.visibilityState === "visible" && toIsoDate(new Date()) === today) void load(today);
    };
    // Going Back can bring up a stored copy of the page, even after signing out.
    const refreshStoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refreshStoredPage);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refreshStoredPage);
    };
  }, [today]);

  const { account, students, reviewed, error } = state;
  const caseload = useMemo(() => buildCaseload(students, now), [students, now]);
  // Yesterday's data has the wrong relative days, so wait for today's.
  const status = state.today === today ? state.status : "loading";
  return { status, error, account, caseload, reviewed, retry: () => void load(today) };
}

/** For the page frame. The screen inside it does the loading. */
export function useStudents() {
  const { status, students, reviewed } = useSyncExternalStore(subscribe, getState, getState);
  return { students, reviewed, isReady: status === "ready" };
}

/** The signed-in counselor, once a screen has loaded. */
export function useAccount() {
  return useSyncExternalStore(subscribe, getState, getState).account;
}
