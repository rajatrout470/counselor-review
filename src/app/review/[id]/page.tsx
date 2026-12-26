import { StudentDetail } from "@/components/review/StudentDetail";

// ReviewShell shows a loading state until the browser has the data, so there is
// nothing here for Next.js to check at build time.
export const instant = false;

/** ReviewShell reads the ID from the address and handles unknown students. */
export default function StudentPage() {
  return <StudentDetail view="week" />;
}
