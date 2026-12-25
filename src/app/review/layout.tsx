import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { ReviewShell } from "@/components/review/ReviewShell";

export const metadata: Metadata = { title: "Review | Caseload" };

export default function ReviewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<Loading layout="review" />}>
      <ReviewShell>{children}</ReviewShell>
    </Suspense>
  );
}
