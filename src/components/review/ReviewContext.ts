import { createContext, useContext } from "react";
import type { CaseloadEntry } from "@/logic/caseload";

interface ReviewContextValue {
  now: Date;
  current: CaseloadEntry | undefined;
  /** Students matching the search and stage, in the order the list shows them. */
  visible: CaseloadEntry[];
  reviewed: ReadonlySet<string>;
}

export const ReviewContext = createContext<ReviewContextValue | null>(null);

export function useReview(): ReviewContextValue {
  const value = useContext(ReviewContext);
  if (!value) throw new Error("useReview must be used inside ReviewShell");
  return value;
}
