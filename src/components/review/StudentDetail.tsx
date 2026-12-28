"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { DialogForm } from "@/components/DialogForm";
import { Icon } from "@/components/Icon";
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
import { Columns } from "./Layout";
import { Quotes, RecordPanel } from "./RecordPanel";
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
  const nameHeading = useRef<HTMLHeadingElement>(null);

  const isReviewed = reviewed.has(student.id);
  const next = findNext(visible, student.id, reviewed);
  const { degree, reapplicant, cycle } = student.goals;
  const firstName = student.name.split(" ")[0];
  const drafts = student.essays.filter((e) => e.status === "review").length;
  const tabs = [
    { key: "week", label: "This week", href: `/review/${student.id}` },
    { key: "application", label: drafts ? `Application, ${drafts} ${drafts === 1 ? "draft" : "drafts"} to read` : "Application", href: `/review/${student.id}/application` },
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

  function unreview() {
    setReviewed([student.id], false);
    showToast({ message: `${student.name} marked as not reviewed.`, undo: () => setReviewed([student.id], true) });
    // This button is about to go, so give keyboard focus somewhere to land.
    nameHeading.current?.focus();
  }

  const reviewButtons = (
    <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1 max-lg:justify-between">
      {isReviewed && !next && <p className="text-muted">Everyone in this list is reviewed.</p>}
      {isReviewed && <button type="button" className={buttonStyles.quiet} onClick={unreview}>Mark as not reviewed</button>}
      {(next || !isReviewed) && (
        <button type="button" className={`${buttonStyles.primary} max-lg:flex-1`} onClick={finishReview}>
          {!next ? "Mark reviewed" : isReviewed ? "Next student" : "Mark reviewed, next student"}
        </button>
      )}
    </div>
  );

  return (
    <main className="flex flex-col rounded-card bg-card lg:h-full lg:overflow-hidden">
      {/* Stays put on wide screens, so finishing a review never needs scrolling back. */}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pt-3 pb-4 md:px-8 lg:h-20 lg:flex-none lg:flex-nowrap lg:py-0">
        <Link href="/review" className={`${buttonStyles.quiet} w-full justify-start lg:hidden`}>Back to list</Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 ref={nameHeading} tabIndex={-1} className="text-title font-medium outline-none">{student.name}</h2>
            {isReviewed && <p className="flex items-center gap-1 text-meta font-medium text-link"><Icon name="check" />Reviewed this week</p>}
          </div>
          <p className="text-muted lg:truncate">
            {STAGE_LABELS[student.stage]}, {degree} {reapplicant ? "re-applicant" : "first-time applicant"} for {cycle}{student.pronouns && ` (${student.pronouns})`}
          </p>
        </div>
        <div className="max-lg:hidden">{reviewButtons}</div>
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
          <Columns
            aside={
              <>
                <Quotes student={student} />
                <RecordPanel
                  student={student}
                  issues={entry.issues}
                  now={now}
                  onEditDetails={() => setForm("details")}
                  onEditField={(field) => setForm({ type: "value", field })}
                />
                <button type="button" className={`${buttonStyles.quietDanger} self-start`} onClick={() => setForm("delete")}>
                  Delete student
                </button>
              </>
            }
          >
            <ActionList entry={entry} headingRef={actionHeading} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
            <DateList student={student} now={now} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
            <TaskList student={student} now={now} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
            <SessionLog student={student} now={now} onOpenForm={setForm} />
          </Columns>
        )}
      </div>
      <div className="sticky bottom-0 rounded-b-card border-t border-line bg-card px-5 py-3 lg:hidden">{reviewButtons}</div>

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
