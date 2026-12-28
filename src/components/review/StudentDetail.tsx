"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { StudentForm } from "@/components/StudentForm";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DialogForm } from "@/components/ui/DialogForm";
import { Title } from "@/components/ui/Heading";
import { Icon } from "@/components/ui/Icon";
import type { SavedStudent } from "@/data/types";
import { GROUP_LABELS, STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { getDetails } from "@/logic/edits";
import { asksForSession, getPriority } from "@/logic/priority";
import { count, firstName } from "@/logic/text";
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

/** The next student down the list who isn't reviewed, then back round to anyone skipped. */
function findNext(visible: CaseloadEntry[], currentId: string, reviewed: ReadonlySet<string>) {
  const position = visible.findIndex(({ student }) => student.id === currentId);
  return [...visible.slice(position + 1), ...visible.slice(0, Math.max(position, 0))].find(({ student }) => !reviewed.has(student.id));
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
  const first = firstName(student);
  // Each thing is acted on in one place, so the lists leave out what is already at the top.
  const flagged = new Set(priority.reasons.flatMap((r) => r.itemId ?? []));
  const drafts = student.essays.filter((e) => e.status === "review").length;
  const tabs = [
    { key: "week", label: "This week", href: `/review/${student.id}` },
    { key: "application", label: drafts ? `Application, ${count(drafts, "draft")} to read` : "Application", href: `/review/${student.id}/application` },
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
    const moved = group === priority.group ? "" : ` ${first} moves to "${GROUP_LABELS[group]}".`;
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

  function toggleReviewed() {
    setReviewed([student.id], !isReviewed);
    showToast({
      message: `${student.name} ${isReviewed ? "marked as not reviewed" : "reviewed"}.`,
      undo: () => setReviewed([student.id], isReviewed),
    });
  }

  // Fills in once pressed, like a checkbox, so a glance shows who is done.
  const reviewButtons = (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {isReviewed && !next && <p className="mr-3 text-muted max-lg:mr-0 max-lg:w-full">Everyone in this list is reviewed.</p>}
      <Button
        aria-label={isReviewed ? "Reviewed. Mark as not reviewed" : undefined}
        title={isReviewed ? "Mark as not reviewed" : undefined}
        variant={isReviewed ? "primary" : "secondary"}
        className="gap-1.5 max-lg:flex-1 max-lg:px-3"
        onClick={toggleReviewed}
      >
        {isReviewed && <Icon name="check" />}
        {isReviewed ? "Reviewed" : "Mark reviewed"}
      </Button>
      {next && (
        <ButtonLink href={`/review/${next.student.id}`} variant="secondary" className="max-lg:flex-1 max-lg:px-3">
          Next student
        </ButtonLink>
      )}
    </div>
  );

  return (
    <main className="flex flex-col rounded-card bg-card lg:h-full lg:overflow-hidden">
      {/* Stays put on wide screens, so finishing a review never needs scrolling back. */}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 pt-3 pb-4 md:px-8 lg:h-20 lg:flex-none lg:flex-nowrap lg:py-0">
        <ButtonLink href="/review" variant="quiet" className="w-full justify-start lg:hidden">Back to list</ButtonLink>
        <div className="min-w-0 flex-1">
          <Title as="h2">{student.name}</Title>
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
            className={`-mb-px flex min-h-control items-center border-b-2 ${view === key ? "border-brand font-medium" : "border-transparent text-soft hover:text-ink"}`}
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
                <Button variant="quietDanger" className="self-start" onClick={() => setForm("delete")}>
                  Delete student
                </Button>
              </>
            }
          >
            <ActionList entry={entry} headingRef={actionHeading} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
            <DateList student={student} flagged={flagged} canAddSession={!asksForSession(priority)} now={now} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
            <TaskList student={student} flagged={flagged} now={now} isSaving={isSaving} onChange={saveNow} onOpenForm={setForm} />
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
