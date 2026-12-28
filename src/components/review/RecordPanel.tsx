import { Button } from "@/components/ui/Button";
import { Section, Facts } from "@/components/ui/Section";
import type { Activity, Student } from "@/data/types";
import type { DataIssue, IssueField } from "@/logic/dataChecks";
import { formatDay, formatMonth } from "@/logic/dates";
import { firstName } from "@/logic/text";

interface Props {
  student: Student;
  issues: DataIssue[];
  now: Date;
  onEditDetails: () => void;
  onEditField: (field: IssueField) => void;
}

/** Changed one at a time, so a corrected value can replace every one on file. Problems are fixed in the list of things to do. */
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
  const { profile, experience, goals } = student;
  const problems = new Set(issues.map((i) => i.field));

  let mcat = join(profile.mcatScores.map((s) => s.value));
  if (!mcat && !problems.has("mcat")) {
    mcat = profile.mcatTestDay === null ? "No test date yet" : `Test on ${formatDay(profile.mcatTestDay, now)}`;
  }

  const groups: { title: string; fields: [label: string, value: string | null, field?: IssueField][] }[] = [
    {
      title: "Academics",
      fields: [
        ["GPA", join(profile.gpa.map((g) => g.value.toFixed(2))), "gpa"],
        ["MCAT", mcat, "mcat"],
        ["School", profile.school],
        ["Degree", profile.degree],
        ["Graduation", join(profile.graduation.map((g) => formatMonth(g.value))), "graduation"],
        ["Status", profile.status, "status"],
        ["Home state", profile.homeState],
      ],
    },
    {
      title: "Applying for",
      fields: [
        ["Specialties", goals.specialties.join(", ") || null],
        ["Targets", goals.targets.join(", ") || null],
      ],
    },
    {
      title: "Experience",
      fields: [
        ["Clinical", describe(experience.clinical), "clinical"],
        ["Research", describe(experience.research), "research"],
        ["Volunteering", describe(experience.volunteering), "volunteering"],
        ["Leadership", experience.leadership],
        ["Awards", experience.awards],
        ["Job", experience.employment],
      ],
    },
  ];

  return (
    <Section title="Student record" action={<Button variant="quiet" onClick={onEditDetails}>Edit details</Button>}>
      <div className="flex flex-col gap-4">
        {groups.map(({ title, fields }) => (
          <div key={title} className="border-t border-line pt-3">
            <h4 className="mb-1 font-medium">{title}</h4>
            <dl>
              {fields.map(([label, value, field]) => (
                <div key={label} className="grid grid-cols-[90px_minmax(0,1fr)_auto] gap-x-3 py-1">
                  <dt className="text-muted">{label}</dt>
                  <dd className={`wrap-anywhere ${field && problems.has(field) ? "font-medium text-danger" : value ? "" : "text-muted"}`}>
                    {value || "Not recorded"}
                  </dd>
                  {field && EDITABLE.includes(field) && !problems.has(field) && (
                    <dd>
                      <Button
                        aria-label={`Edit ${label}`}
                        variant="quiet"
                        className="-my-2"
                        onClick={() => onEditField(field)}
                      >
                        Edit
                      </Button>
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** What the student said on the intake form. Useful in a session and when reading an essay. */
export function Quotes({ student }: { student: Student }) {
  const { helpWanted, goal, values } = student.answers;
  const quotes = [["Wants help with", helpWanted], ["Goal", goal], ["Values", values]]
    .filter((quote): quote is [string, string] => Boolean(quote[1]));
  if (quotes.length === 0) return null;
  return <Section title={`In ${firstName(student)}'s words`}><Facts items={quotes} /></Section>;
}
