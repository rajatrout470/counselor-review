import { StudentDetail } from "@/components/review/StudentDetail";

// ReviewShell shows a loading state until the browser has the data, so there is
// nothing here for Next.js to check at build time.
export const instant = false;

/** Opens on the first student to review. On a phone this shows only the list. */
export default function ReviewPage() {
  return <StudentDetail view="week" />;
}
