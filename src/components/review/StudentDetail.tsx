"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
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
import { ApplicationView } from "./ApplicationView";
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

interface DetailProps {
  view: "week" | "application";
}

export function StudentDetail({ view }: DetailProps) {
  const { current } = useReview();
  if (!current) return null; // ReviewShell explains why.
  // The key starts each student fresh: no open form, scrolled to the top.
  return <Detail key={current.student.id} entry={current} view={view} />;
}

function Detail({ entry, view }: DetailProps & { entry: CaseloadEntry }) {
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
  const drafts = student.essays.filter((e) => e.status === "review").length;
  const tabs = [
    { key: "week", label: "This week", href: `/review/${student.id}` },
    { key: "application", label: drafts ? `Application, ${drafts} to read` : "Application", href: `/review/${student.id}/application` },
  ];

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
    <p className="text-muted">Everyone in this list is reviewed.</p>
  );

  return (
    <main className="flex flex-col rounded-card bg-card lg:h-full lg:overflow-hidden">
      {/* Stays put on wide screens, so finishing a review never needs scrolling back. */}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pt-3 pb-4 md:px-8 lg:h-23 lg:flex-none lg:flex-nowrap lg:py-0">
        <Link href="/review" className={`${buttonStyles.quiet} w-full justify-start lg:hidden`}>Back to list</Link>
        <div className="min-w-0 flex-1">
          <h2 className="text-title font-medium">{student.name}</h2>
          <p className="text-muted lg:truncate">
            {STAGE_LABELS[student.stage]}, {degree} {reapplicant ? "re-applicant" : "first-time applicant"} for {cycle}{student.pronouns && ` (${student.pronouns})`}
          </p>
        </div>
        <div className="max-lg:hidden">{reviewButton}</div>
      </header>

      <nav aria-label={student.name} className="mb-6 flex flex-none gap-6 border-b border-line px-5 md:px-8 lg:mb-0">
        {tabs.map(({ key, label, href }) => (
          <Link
            key={key}
            href={href}
            replace
            aria-current={view === key ? "page" : undefined}
            className={`-mb-px flex min-h-10 items-center border-b-2 pointer-coarse:min-h-11 ${view === key ? "border-brand font-medium" : "border-transparent text-soft hover:text-ink"}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="min-h-0 flex-1 px-5 pb-10 md:px-8 lg:overflow-y-auto lg:pt-6">
        {view === "application" ? (
          <ApplicationView entry={entry} isSaving={isSaving} onSave={save} onSaveNow={saveNow} onOpenForm={setForm} />
        ) : (
        <div className="@container flex max-w-[960px] flex-col gap-10">
          <section>
            <ActionList
              entry={entry}
              headingRef={actionHeading}
              isSaving={isSaving}
              onChange={saveNow}
              onOpenForm={setForm}
            />
          </section>

          <div className="grid items-start gap-x-14 gap-y-10 @2xl:grid-cols-[3fr_2fr]">
            <div className="flex flex-col gap-10">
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
              <button type="button" className={`${buttonStyles.quietDanger} mt-4`} onClick={() => setForm("delete")}>
                Delete student
              </button>
            </div>
          </div>
        </div>
        )}
      </div>
      <div className="sticky bottom-0 rounded-b-card border-t border-line bg-card px-5 py-3 lg:hidden">{reviewButton}</div>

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
