import { buttonStyles } from "@/components/buttonStyles";
import type { Activity, Student } from "@/data/types";
import type { DataIssue, IssueField } from "@/logic/dataChecks";
import { formatDay, formatMonth } from "@/logic/dates";

interface Props {
  student: Student;
  issues: DataIssue[];
  now: Date;
  onEditDetails: () => void;
  onEditField: (field: IssueField) => void;
}

/** Changed one at a time, so a corrected value can replace every one on file. */
const EDITABLE: IssueField[] = ["graduation", "gpa", "mcat"];

function describe(activity: Activity | null): string | null {
  if (!activity) return null;
  const isNumber = /^\d+$/.test(activity.hours);
  const hours = isNumber ? `${Number(activity.hours).toLocaleString("en-US")} hours` : `"${activity.hours}"`;
  return `${hours}, ${activity.detail.charAt(0).toLowerCase()}${activity.detail.slice(1)}`;
}

function join(values: (string | number)[]): string | null {
  return values.join(" or ") || null;
}

/** Everything on file about the student. Fields with a problem are marked. */
export function RecordPanel({ student, issues, now, onEditDetails, onEditField }: Props) {
  const { profile, experience, goals, answers } = student;
  const problems = new Set(issues.map((i) => i.field));

  let mcat = join(profile.mcatScores.map((s) => s.value));
  if (!mcat && !problems.has("mcat")) {
    mcat = profile.mcatTestDay === null ? "No test date yet" : `Test on ${formatDay(profile.mcatTestDay, now)}`;
  }

  const fields: [label: string, value: string | null, field?: IssueField][] = [
    ["Status", profile.status, "status"],
    ["School", profile.school],
    ["Degree", profile.degree],
    ["Graduation", join(profile.graduation.map((g) => formatMonth(g.value))), "graduation"],
    ["Home", profile.homeState],
    ["GPA", join(profile.gpa.map((g) => g.value.toFixed(2))), "gpa"],
    ["MCAT", mcat, "mcat"],
    ["Clinical", describe(experience.clinical), "clinical"],
    ["Research", describe(experience.research), "research"],
    ["Volunteering", describe(experience.volunteering), "volunteering"],
    ["Leadership", experience.leadership],
    ["Awards", experience.awards],
    ["Work", experience.employment],
    ["Interests", goals.specialties.join(", ") || null],
    ["Targets", goals.targets.join(", ") || null],
  ];

  const quotes = [
    ["Wants help with", answers.helpWanted],
    ["Goal", answers.goal],
    ["Values", answers.values],
  ];

  return (
    <aside className="flex flex-col gap-10">
      {quotes.some(([, text]) => text) && <section>
        <h3 className="mb-1 flex min-h-9 items-center text-heading font-medium pointer-coarse:min-h-11">In {student.name.split(" ")[0]}&apos;s words</h3>
        <dl className="flex flex-col gap-3 border-t border-line pt-3">
          {quotes.map(([label, text]) => text && (
            <div key={label}>
              <dt className="text-meta text-muted">{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>}
      <section>
        <div className="mb-1 flex items-center justify-between gap-4">
          <h3 className="text-heading font-medium">Record</h3>
          <button type="button" className={buttonStyles.quiet} onClick={onEditDetails}>Edit details</button>
        </div>
        <dl className="border-t border-line pt-1.5">
          {fields.map(([label, value, field]) => (
            <div key={label} className="grid grid-cols-[92px_minmax(0,1fr)_auto] gap-x-3 py-1.5">
              <dt className="text-muted">{label}</dt>
              <dd className={field && problems.has(field) ? "font-medium text-danger" : value ? "" : "text-muted"}>
                {value || "Not recorded"}
              </dd>
              {field && EDITABLE.includes(field) && (
                <dd>
                  <button
                    type="button"
                    aria-label={`Edit ${label}`}
                    className="-my-2 min-h-9 cursor-pointer px-1 pointer-coarse:min-h-11 text-link underline-offset-4 hover:underline"
                    onClick={() => onEditField(field)}
                  >
                    Edit
                  </button>
                </dd>
              )}
            </div>
          ))}
        </dl>
      </section>
    </aside>
  );
}
