"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import type { Student } from "@/data/types";
import { GROUP_LABELS, STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { getPriority } from "@/logic/priority";
import { ActionList } from "./ActionList";
import { EditForm, type OpenForm } from "./EditForm";
import { RecordPanel } from "./RecordPanel";
import { useReview } from "./ReviewContext";
import { SessionLog } from "./SessionLog";
import { TaskList } from "./TaskList";

/** A finished change, kept so the counselor can undo it. */
interface LastChange {
  message: string;
  previous: Student;
}

/** The most urgent student in the list who hasn't been reviewed yet. */
function findNext(visible: CaseloadEntry[], currentId: string, reviewed: Set<string>) {
  return visible.find(({ student }) => student.id !== currentId && !reviewed.has(student.id));
}

export function StudentDetail() {
  const { current } = useReview();
  // The key starts each student fresh: no open form, no undo, scrolled to the top.
  return <Detail key={current.student.id} entry={current} />;
}

function Detail({ entry }: { entry: CaseloadEntry }) {
  const { now, visible, reviewed, setReviewed, saveStudent } = useReview();
  const { student, priority } = entry;
  const router = useRouter();
  const [form, setForm] = useState<OpenForm | null>(null);
  const [lastChange, setLastChange] = useState<LastChange | null>(null);
  const actionHeading = useRef<HTMLHeadingElement>(null);

  const isReviewed = reviewed.has(student.id);
  const next = findNext(visible, student.id, reviewed);
  const { degree, reapplicant, cycle } = student.goals;

  function change(message: string, changed: Student) {
    const group = getPriority(changed, now).group;
    const moved = group === priority.group ? "" : ` ${student.name.split(" ")[0]} moves to "${GROUP_LABELS[group]}".`;
    saveStudent(changed);
    setLastChange({ message: message + moved, previous: student });
    setForm(null);
    // The button just used may be gone, so give keyboard focus somewhere to land.
    actionHeading.current?.focus();
  }

  function undo() {
    if (!lastChange) return;
    saveStudent(lastChange.previous);
    setLastChange(null);
    actionHeading.current?.focus();
  }

  function finishReview() {
    setReviewed([student.id], true);
    if (next) router.push(`/review/${next.student.id}`);
  }

  const reviewButton = next || !isReviewed ? (
    <button type="button" className={`${buttonStyles.primary} max-lg:w-full`} onClick={finishReview}>
      {!next ? "Mark reviewed" : isReviewed ? "Next student" : "Reviewed, next student"}
    </button>
  ) : (
    <p className="py-2.5 text-muted">Everyone in this list is reviewed.</p>
  );

  return (
    <main className="flex flex-col rounded-panel bg-white lg:h-full lg:overflow-hidden">
      <div className="min-h-0 flex-1 px-4 pt-3 pb-7 md:px-9 lg:overflow-y-auto lg:pt-8 lg:pb-10">
        <div className="flex max-w-[920px] flex-col gap-8">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Link href="/review" className={`${buttonStyles.quiet} lg:hidden`}>Back to list</Link>
              <h2 className="text-4xl leading-[1.1] font-medium tracking-[-0.03em] max-md:text-[32px]">{student.name}</h2>
              <p className="mt-1.5 text-muted">
                {STAGE_LABELS[student.stage]}, {degree} {reapplicant ? "re-applicant" : "first-time applicant"} for {cycle} ({student.pronouns})
              </p>
            </div>
            <div className="max-lg:hidden">{reviewButton}</div>
          </header>

          <section className="rounded-[22px] bg-inset p-5 max-md:p-4">
            <ActionList
              entry={entry}
              headingRef={actionHeading}
              onChange={change}
              onOpenForm={setForm}
            />
            <div aria-live="polite">
              {lastChange && (
                <div className="flex flex-wrap items-center gap-x-4 border-t border-[#dde1de] pt-1">
                  <span>{lastChange.message}</span>
                  <button type="button" className={buttonStyles.quiet} onClick={undo}>Undo</button>
                </div>
              )}
            </div>
            {form && (
              <EditForm
                key={JSON.stringify(form)}
                form={form}
                student={student}
                now={now}
                onSave={change}
                onCancel={() => setForm(null)}
              />
            )}
          </section>

          <div className="grid items-start gap-x-12 gap-y-8 xl:grid-cols-[3fr_2fr]">
            <div className="flex flex-col gap-8">
              <TaskList student={student} now={now} onChange={change} />
              <SessionLog student={student} now={now} onOpenForm={setForm} />
            </div>
            <RecordPanel student={student} issues={entry.issues} now={now} />
          </div>
        </div>
      </div>
      <div className="sticky bottom-0 rounded-b-panel border-t border-line bg-white px-4 py-3 lg:hidden">{reviewButton}</div>
    </main>
  );
}
