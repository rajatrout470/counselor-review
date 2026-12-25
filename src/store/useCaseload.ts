import { useMemo } from "react";
import { buildCaseload } from "@/logic/caseload";
import { useReviewed } from "./useReviewed";
import { useStudents } from "./useStudents";

/** Everything a screen needs: ranked students, weekly reviews and ways to change them. */
export function useCaseload(now: Date) {
  const { students, saveStudent } = useStudents(now);
  const { reviewed, setReviewed } = useReviewed(now);
  const caseload = useMemo(() => buildCaseload(students, now), [students, now]);
  return { caseload, saveStudent, reviewed, setReviewed };
}
