import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { Icon } from "@/components/Icon";
import type { Essay, WorkActivity } from "@/data/types";
import { checkActivity, checkApplication, checkEssay, ESSAY_STATUS_LABELS, getRules, type Rules } from "@/logic/application";
import type { CaseloadEntry } from "@/logic/caseload";
import { changes, type Change } from "@/store/api";
import { ActivityForm } from "./ActivityForm";
import { DropdownRow, DropdownSection } from "./Dropdown";
import type { OpenForm } from "./EditForm";
import { EssayForm } from "./EssayForm";
import { Columns, emptyStyle, Panel, panelRowStyle } from "./Layout";
import { Quotes } from "./RecordPanel";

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

function count(value: number, one: string, many = `${one}s`): string {
  return `${value} ${value === 1 ? one : many}`;
}

/** The student's essays and activities, and what is left before they can submit. */
export function ApplicationView({ entry, isSaving, onSave, onSaveNow, onOpenForm }: Props) {
  const { student, issues } = entry;
  const { essays, activities } = student;
  const [open, setOpen] = useState<Open>(null);
  const rules = getRules(student);
  const isWriting = student.stage === "mcat-prep" || student.stage === "essays";
  const checks = checkApplication(student, issues);
  const left = checks.filter((c) => !c.isDone).length;
  const firstName = student.name.split(" ")[0];
  const hasExperience = Object.values(student.experience).some(Boolean);

  return (
    <Columns
      aside={
        <>
          <Quotes student={student} />
          <Limits rules={rules} />
        </>
      }
    >
      {isWriting ? (
        <Panel title={left === 0 ? `${firstName} is ready to submit` : `${count(left, "thing")} left before ${firstName} can submit`}>
          <ul>
            {checks.map(({ key, title, detail, isDone, request, next }) => (
              <li key={key} className={`${panelRowStyle} flex items-center gap-3`}>
                <span className={`flex size-5 flex-none items-center justify-center rounded-full ${isDone ? "bg-brand text-white" : "border-[1.5px] border-dashed border-field bg-card"}`}>
                  {isDone && <Icon name="check" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium"><span className="sr-only">{isDone ? "Done: " : "To do: "}</span>{title}</p>
                  <p className="text-meta text-soft">{detail}</p>
                </div>
                {request && (
                  <button type="button" aria-label={`Ask for: ${request}`} className={`${buttonStyles.secondary} bg-card`} onClick={() => onOpenForm({ type: "task", title: request })}>
                    Ask {firstName}
                  </button>
                )}
                {next === "read" && (
                  <button type="button" aria-label={`Read ${title}`} className={`${buttonStyles.secondary} bg-card`} onClick={() => setOpen({ essay: essays.find((e) => e.title === title) ?? null })}>
                    Read draft
                  </button>
                )}
                {next === "record" && <Link href={`/review/${student.id}`} replace className={`${buttonStyles.secondary} bg-card`}>Fix this</Link>}
              </li>
            ))}
          </ul>
        </Panel>
      ) : (
        <Panel title={`${firstName} has submitted`} hint="Add secondary essays and update letters below as schools ask for them." />
      )}

      <DropdownSection
        title="Essays"
        summary={essays.length === 0 ? "No essays yet" : count(essays.length, "essay")}
        addLabel="Add essay"
        onAdd={() => setOpen({ essay: null })}
      >
        {essays.length === 0 && (
          <p className={emptyStyle}>Add an essay to paste a draft, check its length and leave feedback.</p>
        )}
        <ul>
          {essays.map((essay) => (
            <DropdownRow
              key={essay.id}
              title={essay.title}
              detail={`${ESSAY_STATUS_LABELS[essay.status]}, ${essay.text.length.toLocaleString("en-US")} of ${essay.limit.toLocaleString("en-US")} characters`}
              problem={checkEssay(essay)}
              editLabel="Edit or give feedback"
              onEdit={() => setOpen({ essay })}
            >
              <p>{essay.text || "No draft yet."}</p>
              {essay.feedback && <p><span className="font-medium text-ink">Your feedback:</span> {essay.feedback}</p>}
            </DropdownRow>
          ))}
        </ul>
      </DropdownSection>

      <DropdownSection
        title="Work and activities"
        summary={`${activities.length === 0 ? "None listed yet" : count(activities.length, "activity", "activities")}${Number.isFinite(rules.maxActivities) ? `, up to ${rules.maxActivities} allowed` : ""}`}
        addLabel="Add activity"
        onAdd={() => setOpen({ activity: null })}
      >
        {activities.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3">
            <p className="min-w-0 flex-[1_1_260px] text-muted">
              {hasExperience
                ? `Start with the jobs, research and volunteering already on ${firstName}'s record.`
                : "Add jobs, volunteering, research and awards."}
            </p>
            {hasExperience && (
              <button
                type="button"
                disabled={isSaving}
                className={buttonStyles.secondary}
                onClick={() => onSaveNow("Copied from the record.", changes.activitiesFromRecord())}
              >
                Copy from record
              </button>
            )}
          </div>
        )}
        <ul>
          {activities.map((activity) => (
            <DropdownRow
              key={activity.id}
              title={activity.name}
              detail={[
                activity.type,
                activity.hours && `${activity.hours.toLocaleString("en-US")} hours`,
                activity.isMeaningful && rules.maxMeaningful > 0 && "most meaningful",
              ].filter(Boolean).join(", ")}
              problem={checkActivity(activity, rules).join(". ")}
              editLabel="Edit"
              onEdit={() => setOpen({ activity })}
            >
              {activity.organization && <p className="font-medium">{activity.organization}</p>}
              <p>{activity.description || "No description yet."}</p>
              {activity.isMeaningful && activity.whyMeaningful && <p><span className="font-medium">Why it mattered:</span> {activity.whyMeaningful}</p>}
            </DropdownRow>
          ))}
        </ul>
      </DropdownSection>

      {open && "essay" in open && <EssayForm student={student} essay={open.essay} onSave={onSave} onClose={() => setOpen(null)} />}
      {open && "activity" in open && <ActivityForm student={student} activity={open.activity} onSave={onSave} onClose={() => setOpen(null)} />}
    </Columns>
  );
}

/** What the application service accepts, to check a draft against. */
function Limits({ rules }: { rules: Rules }) {
  const characters = (value: number) => `${value.toLocaleString("en-US")} characters`;
  const limits = [
    ...rules.essays.map((e) => [e.title, characters(e.limit)]),
    ["Activities", Number.isFinite(rules.maxActivities) ? `Up to ${rules.maxActivities}` : "Any number"],
    ["Each activity", characters(rules.descriptionLimit)],
    ...(rules.maxMeaningful > 0 ? [["Most meaningful", `Up to ${rules.maxMeaningful}, with ${characters(rules.meaningfulLimit)} more each`]] : []),
  ];
  return (
    <section>
      <h3 className="mb-2.5 text-body font-semibold">{rules.service} limits</h3>
      <dl className="flex flex-col gap-3">
        {limits.map(([label, value]) => (
          <div key={label}>
            <dt className="text-meta text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
