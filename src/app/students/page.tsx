import type { Metadata } from "next";
import { StudentsPage } from "@/components/students/StudentsPage";

export const metadata: Metadata = { title: "Students | Caseload" };

export default function Page() {
  return <StudentsPage />;
}
