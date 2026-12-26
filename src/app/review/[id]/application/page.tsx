import type { Metadata } from "next";
import { StudentDetail } from "@/components/review/StudentDetail";

export const metadata: Metadata = { title: "Application | Caseload" };

// As in the page above: nothing here to check at build time.
export const instant = false;

export default function ApplicationPage() {
  return <StudentDetail view="application" />;
}
