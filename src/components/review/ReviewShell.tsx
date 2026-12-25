"use client";

import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Loading } from "@/components/Loading";
import type { Stage } from "@/data/types";
import { useCaseload } from "@/store/useCaseload";
import { useNow } from "@/store/useNow";
import { ReviewContext } from "./ReviewContext";
import { StudentPicker } from "./StudentPicker";

interface Props {
  children: React.ReactNode;
}

export function ReviewShell({ children }: Props) {
  const now = useNow();
  return now ? <ReviewContent now={now}>{children}</ReviewContent> : <Loading />;
}

/** Ignores case and accents, so "tomas" finds Tomás. */
function simplify(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Keeps the list in place while the student beside it changes. */
function ReviewContent({ now, children }: Props & { now: Date }) {
  const { id } = useParams<{ id?: string }>();
  const { caseload, saveStudent, reviewed, setReviewed } = useCaseload(now);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "all">("all");

  // Chosen once, so fixing a student's problems doesn't swap them for another.
  const [firstId] = useState(
    () => (caseload.find((e) => !reviewed.has(e.student.id)) ?? caseload[0]).student.id,
  );
  const currentId = id ?? firstId;

  const visible = useMemo(() => {
    const search = simplify(query.trim());
    return caseload.filter(
      ({ student }) =>
        (stage === "all" || student.stage === stage) && simplify(student.name).includes(search),
    );
  }, [caseload, query, stage]);

  const current = caseload.find((e) => e.student.id === currentId) ?? caseload[0];

  return (
    <ReviewContext value={{ now, current, visible, reviewed, setReviewed, saveStudent }}>
      <div className="flex min-h-0 flex-1 gap-5 px-3 pb-3 md:px-7 md:pb-7 lg:h-[calc(100dvh-80px)] lg:flex-none">
        <div className={`min-w-0 flex-1 lg:max-w-[400px] ${id ? "max-lg:hidden" : ""}`}>
          <StudentPicker
            query={query}
            onQueryChange={setQuery}
            stage={stage}
            onStageChange={setStage}
            total={caseload.length}
          />
        </div>
        <div className={`min-w-0 flex-1 ${id ? "" : "max-lg:hidden"}`}>{children}</div>
      </div>
    </ReviewContext>
  );
}
