"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { buttonStyles } from "@/components/buttonStyles";
import { DialogForm } from "@/components/DialogForm";
import { StudentForm } from "@/components/StudentForm";
import type { SavedStudent } from "@/data/types";
import { GROUP_LABELS, STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { getDetails } from "@/logic/edits";
import { getPriority } from "@/logic/priority";
import { changes, errorMessage, type Change } from "@/store/api";
import { changeStudent, removeStudent, setReviewed, undoChange } from "@/store/caseloadStore";
import { showToast } from "@/store/toast";
import { ActionList } from "./ActionList";
import { DateList } from "./DateList";
import { EditForm, type OpenForm } from "./EditForm";
import { RecordPanel } from "./RecordPanel";
import { useReview } from "./ReviewContext";
import { SessionLog } from "./SessionLog";
import { TaskList } from "./TaskList";

/** The most urgent student in the list who hasn't been reviewed yet. */
function findNext(visible: CaseloadEntry[], currentId: string, reviewed: ReadonlySet<string>) {
  return visible.find(({ student }) => student.id !== currentId && !reviewed.has(student.id));
}

export function StudentDetail() {
  const { current } = useReview();
  if (!current) return null; // ReviewShell explains why.
  // The key starts each student fresh: no open form, scrolled to the top.
  return <Detail key={current.student.id} entry={current} />;
}

function Detail({ entry }: { entry: CaseloadEntry }) {
  const { now, visible, reviewed } = useReview();
  const { student, priority } = entry;
  const router = useRouter();
  const [form, setForm] = useState<OpenForm | "details" | "delete" | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const actionHeading = useRef<HTMLHeadingElement>(null);

  const isReviewed = reviewed.has(student.id);
  const next = findNext(visible, student.id, reviewed);
  const { degree, reapplicant, cycle } = student.goals;
  const firstName = student.name.split(" ")[0];

  async function undo(changed: SavedStudent) {
    try {
      await undoChange(changed);
      showToast({ message: "Change undone." });
    } catch (error) {
      showToast({ message: errorMessage(error), isError: true });
    }
  }

  /** Saves a change and offers to undo it. Throws if it can't be saved. */
  async function save(message: string, change: Change) {
    const changed = await changeStudent(student.id, change);
    const group = getPriority(changed, now).group;
    const moved = group === priority.group ? "" : ` ${firstName} moves to "${GROUP_LABELS[group]}".`;
    showToast({ message: message + moved, undo: () => void undo(changed) });
  }

  /** For buttons and checkboxes, which have no form to show an error in. */
  async function saveNow(message: string, change: Change) {
    const button = document.activeElement;
    setIsSaving(true);
    try {
      await save(message, change);
    } catch (error) {
      showToast({ message: `Not saved. ${errorMessage(error)}`, isError: true });
    }
    setIsSaving(false);
    // The button may be gone now, so give keyboard focus somewhere to land.
    requestAnimationFrame(() => {
      if (button instanceof HTMLElement && button.isConnected) button.focus();
      else actionHeading.current?.focus();
    });
  }

  function finishReview() {
    if (!isReviewed) {
      setReviewed([student.id], true);
      showToast({ message: `${student.name} reviewed.`, undo: () => setReviewed([student.id], false) });
    }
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
          <header className="flex flex-wrap items-center gap-4">
            <Link href="/review" className={`${buttonStyles.quiet} w-full justify-start lg:hidden`}>Back to list</Link>
            <Avatar name={student.name} large />
            <div className="min-w-0 flex-1">
              <h2 className="text-4xl leading-[1.1] font-medium tracking-[-0.03em] max-md:text-[32px]">{student.name}</h2>
              <p className="mt-1.5 text-muted">
                {STAGE_LABELS[student.stage]}, {degree} {reapplicant ? "re-applicant" : "first-time applicant"} for {cycle}{student.pronouns && ` (${student.pronouns})`}
              </p>
            </div>
            <div className="max-lg:hidden">{reviewButton}</div>
          </header>

          <section className="rounded-[22px] bg-inset p-5 max-md:p-4">
            <ActionList
              entry={entry}
              headingRef={actionHeading}
              isSaving={isSaving}
              onChange={saveNow}
              onOpenForm={setForm}
            />
          </section>

          <div className="grid items-start gap-x-12 gap-y-8 xl:grid-cols-[3fr_2fr]">
            <div className="flex flex-col gap-8">
              <TaskList student={student} now={now} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
              <DateList student={student} now={now} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
              <SessionLog student={student} now={now} onOpenForm={setForm} />
            </div>
            <div>
              <RecordPanel
                student={student}
                issues={entry.issues}
                now={now}
                onEditDetails={() => setForm("details")}
                onEditField={(field) => setForm({ type: "value", field })}
              />
              <button type="button" className={`${buttonStyles.quiet} mt-4 text-[#b3300a]`} onClick={() => setForm("delete")}>
                Delete student
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="sticky bottom-0 rounded-b-panel border-t border-line bg-white px-4 py-3 lg:hidden">{reviewButton}</div>

      {form === "details" && (
        <StudentForm
          details={getDetails(student)}
          onSave={(details) => save("Details saved.", changes.details(details))}
          onClose={() => setForm(null)}
        />
      )}
      {form === "delete" && (
        <DialogForm
          title={`Delete ${student.name}?`}
          submitLabel="Delete student"
          isDanger
          onSubmit={async () => {
            await removeStudent(student.id);
            showToast({ message: `${student.name} deleted.` });
            router.replace("/review");
          }}
          onClose={() => setForm(null)}
        >
          <p>This removes their record, tasks, sessions and notes. It can&apos;t be undone.</p>
        </DialogForm>
      )}
      {form && typeof form === "object" && (
        <EditForm form={form} student={student} now={now} onSave={save} onClose={() => setForm(null)} />
      )}
    </main>
  );
}
