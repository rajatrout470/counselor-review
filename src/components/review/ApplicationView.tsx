import { useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { Icon } from "@/components/Icon";
import type { Essay, WorkActivity } from "@/data/types";
import { checkActivity, checkApplication, checkEssay, ESSAY_STATUS_LABELS, getRules } from "@/logic/application";
import type { CaseloadEntry } from "@/logic/caseload";
import { changes, type Change } from "@/store/api";
import { ActivityForm } from "./ActivityForm";
import type { OpenForm } from "./EditForm";
import { EssayForm } from "./EssayForm";

interface Props {
  entry: CaseloadEntry;
  isSaving: boolean;
  /** Throws if it can't save, for forms. */
  onSave: (message: string, change: Change) => Promise<void>;
  /** For buttons, which have nowhere to show an error. */
  onSaveNow: (message: string, change: Change) => Promise<void>;
  onOpenForm: (form: OpenForm) => void;
}

type Open = { essay: Essay | null } | { activity: WorkActivity | null } | null;

/** The student's essays and activities, and what is left before they can submit. */
export function ApplicationView({ entry, isSaving, onSave, onSaveNow, onOpenForm }: Props) {
  const { student, issues } = entry;
  const { essays, activities } = student;
  const [open, setOpen] = useState<Open>(null);
  const rules = getRules(student);
  const isWriting = student.stage === "mcat-prep" || student.stage === "essays";
  const checks = checkApplication(student, issues);
  const firstName = student.name.split(" ")[0];

  return (
    <div className="flex max-w-[760px] flex-col gap-10">
      {isWriting ? (
        <section>
          <h3 className="mb-1 text-heading font-medium">
            Ready to submit: {checks.filter((c) => c.isDone).length} of {checks.length}
          </h3>
          <ul>
            {checks.map(({ key, title, detail, isDone, request }) => (
              <li key={key} className="flex min-h-15 items-center gap-3 border-t border-line py-2">
                <span className={`flex size-5 flex-none items-center justify-center rounded-full ${isDone ? "bg-brand text-white" : "border-[1.5px] border-dashed border-field"}`}>
                  {isDone && <Icon name="check" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium"><span className="sr-only">{isDone ? "Done: " : "To do: "}</span>{title}</p>
                  <p className="text-meta text-muted">{detail}</p>
                </div>
                {request && (
                  <button type="button" aria-label={`Ask for: ${request}`} className={buttonStyles.secondary} onClick={() => onOpenForm({ type: "task", title: request })}>
                    Ask {firstName}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-muted">{firstName} has submitted. Keep secondary essays and update letters here.</p>
      )}

      <section>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
          <h3 className="text-heading font-medium">Essays</h3>
          <button type="button" className={buttonStyles.quiet} onClick={() => setOpen({ essay: null })}>Add essay</button>
        </div>
        {essays.length === 0 && <p className="border-t border-line py-3 text-muted">No essays yet.</p>}
        <ul>
          {essays.map((essay) => {
            const problem = checkEssay(essay);
            return (
              <li key={essay.id} className="border-t border-line py-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium">{essay.title}</p>
                    <p className="text-meta text-muted">
                      {ESSAY_STATUS_LABELS[essay.status]}, {essay.text.length.toLocaleString("en-US")} of {essay.limit.toLocaleString("en-US")} characters
                    </p>
                    {problem && <p className="text-meta font-medium text-danger">{problem}</p>}
                  </div>
                  <button type="button" aria-label={`Open ${essay.title}`} className={`${buttonStyles.quiet} -mt-2`} onClick={() => setOpen({ essay })}>
                    {essay.status === "review" ? "Read draft" : "Open"}
                  </button>
                </div>
                {essay.text && <p className="mt-1 line-clamp-2 text-soft">{essay.text}</p>}
                {essay.feedback && <p className="mt-2 text-soft"><span className="font-medium text-ink">Your feedback:</span> {essay.feedback}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
          <h3 className="text-heading font-medium">
            Work and activities{activities.length > 0 && `, ${activities.length}${Number.isFinite(rules.maxActivities) ? ` of ${rules.maxActivities}` : ""}`}
          </h3>
          <button type="button" className={buttonStyles.quiet} onClick={() => setOpen({ activity: null })}>Add activity</button>
        </div>
        {activities.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3">
            <p className="text-muted">Nothing listed for {rules.service} yet.</p>
            {Object.values(student.experience).some(Boolean) && (
              <button
                type="button"
                disabled={isSaving}
                className={buttonStyles.secondary}
                onClick={() => onSaveNow("List started from the record.", changes.activitiesFromRecord())}
              >
                Start from the record
              </button>
            )}
          </div>
        )}
        <ul>
          {activities.map((activity) => {
            const problems = checkActivity(activity, rules);
            return (
              <li key={activity.id} className="flex items-start justify-between gap-4 border-t border-line py-3">
                <div className="min-w-0">
                  <p className="font-medium">{activity.name}</p>
                  <p className="text-meta text-muted">
                    {[
                      activity.type,
                      activity.hours && `${activity.hours.toLocaleString("en-US")} hours`,
                      activity.isMeaningful && rules.maxMeaningful > 0 && "most meaningful",
                    ].filter(Boolean).join(", ")}
                  </p>
                  {activity.description && <p className="mt-1 line-clamp-2 text-soft">{activity.description}</p>}
                  {problems.length > 0 && <p className="mt-1 text-meta font-medium text-danger">{problems.join(". ")}</p>}
                </div>
                <button type="button" aria-label={`Open ${activity.name}`} className={`${buttonStyles.quiet} -mt-2`} onClick={() => setOpen({ activity })}>Open</button>
              </li>
            );
          })}
        </ul>
      </section>

      {open && "essay" in open && <EssayForm student={student} essay={open.essay} onSave={onSave} onClose={() => setOpen(null)} />}
      {open && "activity" in open && <ActivityForm student={student} activity={open.activity} onSave={onSave} onClose={() => setOpen(null)} />}
    </div>
  );
}
