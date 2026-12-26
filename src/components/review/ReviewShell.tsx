"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { LoadError } from "@/components/LoadError";
import { Loading } from "@/components/Loading";
import { Message } from "@/components/Message";
import type { Stage } from "@/data/types";
import { matchesSearch, type CaseloadEntry } from "@/logic/caseload";
import { useCaseload } from "@/store/useCaseload";
import { useNow } from "@/store/useNow";
import { ReviewContext } from "./ReviewContext";
import { StudentPicker } from "./StudentPicker";

interface Props {
  children: React.ReactNode;
}

export function ReviewShell({ children }: Props) {
  const now = useNow();
  return now ? <ReviewLoader now={now}>{children}</ReviewLoader> : <Loading layout="review" />;
}

function ReviewLoader({ now, children }: Props & { now: Date }) {
  const { status, error, caseload, reviewed, retry } = useCaseload(now);
  if (status === "loading") return <Loading layout="review" />;
  if (status === "error") return <LoadError error={error} onRetry={retry} />;
  return <ReviewContent now={now} caseload={caseload} reviewed={reviewed}>{children}</ReviewContent>;
}

interface ContentProps extends Props {
  now: Date;
  caseload: CaseloadEntry[];
  reviewed: ReadonlySet<string>;
}

/** Keeps the list in place while the student beside it changes. */
function ReviewContent({ now, caseload, reviewed, children }: ContentProps) {
  const { id } = useParams<{ id?: string }>();
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "all">("all");

  // Chosen once, so fixing a student's problems doesn't swap them for another.
  const [firstId] = useState(
    () => (caseload.find((e) => !reviewed.has(e.student.id)) ?? caseload[0])?.student.id,
  );

  const visible = useMemo(() => {
    return caseload.filter(
      ({ student }) =>
        (stage === "all" || student.stage === stage) && matchesSearch(student.name, query),
    );
  }, [caseload, query, stage]);

  // A wrong address should say so. Without one, anybody will do.
  const current = caseload.find((e) => e.student.id === (id ?? firstId)) ?? (id ? undefined : caseload[0]);

  return (
    <ReviewContext value={{ now, current, visible, reviewed }}>
      <div className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 gap-4 px-3 pt-4 pb-6 md:px-6 lg:h-[calc(100dvh-72px)] lg:flex-none">
        <div className={`min-w-0 flex-1 lg:max-w-[340px] ${id ? "max-lg:hidden" : ""}`}>
          <StudentPicker
            query={query}
            onQueryChange={setQuery}
            stage={stage}
            onStageChange={setStage}
            total={caseload.length}
          />
        </div>
        <div className={`min-w-0 flex-1 ${id ? "" : "max-lg:hidden"}`}>
          {current ? children : (
            <Message
              title={id ? "Student not found" : "No students yet"}
              text={id ? "They may have been deleted, or the link may be wrong." : "Add your first student to start reviewing."}
            >
              <Link href={id ? "/review" : "/students"} className={buttonStyles.primary}>
                {id ? "Back to review" : "Go to students"}
              </Link>
            </Message>
          )}
        </div>
      </div>
    </ReviewContext>
  );
}
