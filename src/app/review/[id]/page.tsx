import { notFound } from "next/navigation";
import { StudentDetail } from "@/components/review/StudentDetail";
import { students } from "@/data/students";

export function generateStaticParams() {
  return students.map(({ id }) => ({ id }));
}

export default async function StudentPage({ params }: PageProps<"/review/[id]">) {
  const { id } = await params;
  if (!students.some((s) => s.id === id)) notFound();
  return <StudentDetail />;
}
