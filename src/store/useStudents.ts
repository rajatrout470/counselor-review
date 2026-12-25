import { useCallback, useMemo, useSyncExternalStore } from "react";
import { students as demoStudents } from "@/data/students";
import type { Student } from "@/data/types";
import { avoidWeekends, daysBetween, shiftDays, toIsoDate } from "@/logic/dates";
import { createBrowserStorage } from "./browserStorage";

/** Days in a record are relative, so a saved copy has to remember its date. */
interface SavedStudents {
  savedOn: string;
  students: Student[];
}

const storage = createBrowserStorage("counselor-review:students");

/**
 * Until the counselor changes something, the demo students are always set
 * around today. After that, time passes for the saved copy as it really would.
 */
function load(saved: string | null, today: Date): Student[] {
  if (saved) {
    try {
      const { savedOn, students }: SavedStudents = JSON.parse(saved);
      const daysPassed = daysBetween(savedOn, today);
      if (Array.isArray(students) && !Number.isNaN(daysPassed)) {
        return daysPassed === 0 ? students : students.map((s) => shiftDays(s, -daysPassed));
      }
    } catch {
      // The saved copy can't be read, so start again from the demo students.
    }
  }
  return demoStudents.map((s) => avoidWeekends(s, today));
}

export function resetStudents() {
  storage.write(null);
}

export function useStudents(today: Date) {
  const saved = useSyncExternalStore(storage.subscribe, storage.read, () => null);
  const students = useMemo(() => load(saved, today), [saved, today]);

  const saveStudent = useCallback(
    (changed: Student) => {
      const next: SavedStudents = {
        savedOn: toIsoDate(today),
        students: load(storage.read(), today).map((s) => (s.id === changed.id ? changed : s)),
      };
      storage.write(JSON.stringify(next));
    },
    [today],
  );

  return { students, saveStudent };
}
