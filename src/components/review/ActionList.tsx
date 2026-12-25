import type { Ref } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { GroupDot } from "@/components/GroupDot";
import type { Student } from "@/data/types";
import { GROUP_LABELS, type CaseloadEntry } from "@/logic/caseload";
import type { DataIssue } from "@/logic/dataChecks";
import { formatDay, formatMonth } from "@/logic/dates";
import { correctField, setDeadlineDone, setTaskDone } from "@/logic/edits";
import type { Reason } from "@/logic/priority";
import type { OpenForm } from "./EditForm";
import { useReview } from "./ReviewContext";

interface Props {
  entry: CaseloadEntry;
  headingRef: Ref<HTMLHeadingElement>;
  onChange: (message: string, student: Student) => void;
  onOpenForm: (form: OpenForm) => void;
}

interface Row {
  key: string;
  title: string;
  detail: string;
  buttons: { label: string; onClick: () => void }[];
}

/** Every reason the student is flagged, each with the button that fixes it. */
export function ActionList({ entry, headingRef, onChange, onOpenForm }: Props) {
  const { now } = useReview();
  const { student, priority, issues } = entry;

  function reasonRow(reason: Reason): Row | null {
    const row = (detail: string, label: string, onClick: () => void): Row => ({
      key: reason.kind,
      title: reason.text,
      detail,
      buttons: [{ label, onClick }],
    });

    switch (reason.kind) {
      case "interview": {
        const interview = student.interviews.filter((i) => i.day >= 0).sort((a, b) => a.day - b.day)[0];
        return row(`${interview.school}, ${formatDay(interview.day, now)}`, "Schedule prep", () =>
          onOpenForm({ type: "session", interviewDay: interview.day }),
        );
      }
      case "deadline": {
        const deadline = student.deadlines.find((d) => d.id === reason.itemId)!;
        return row(formatDay(deadline.day, now), "Mark done", () =>
          onChange("Marked done.", setDeadlineDone(student, deadline.id, true)),
        );
      }
      case "overdue": {
        const task = student.tasks.find((t) => t.id === reason.itemId)!;
        return row(`Was due ${formatDay(task.dueDay, now)}`, "Mark received", () =>
          onChange(`${task.title} received.`, setTaskDone(student, task.id, true)),
        );
      }
      case "quiet": {
        const last = student.log.find((e) => e.kind !== "note");
        return row(last ? `Last spoke ${formatDay(last.day, now)}` : "Nothing in the log", "Log check-in", () =>
          onOpenForm({ type: "check-in" }),
        );
      }
      case "no-session": {
        // Booking interview prep fixes this too, so don't ask twice.
        if (priority.reasons.some((r) => r.kind === "interview")) return null;
        return row("Nothing on the calendar", "Schedule session", () => onOpenForm({ type: "session" }));
      }
      case "data":
        return null; // Listed one by one below.
    }
  }

  function issueRow(issue: DataIssue): Row {
    const { field, kind, title, options } = issue;
    const key = `${field}-${kind}`;
    const show = (value: string | number) => (field === "graduation" ? formatMonth(String(value)) : String(value));

    if (kind === "conflict") {
      return {
        key,
        title: `${title}. Which is right?`,
        detail: options.map((o) => `${show(o.value)} from ${o.source.toLowerCase()}, ${formatDay(o.recordedDay, now)}`).join(". "),
        buttons: options.map((o) => ({
          label: `Use ${show(o.value)}`,
          onClick: () => onChange(`Set to ${show(o.value)}.`, correctField(student, field, String(o.value))),
        })),
      };
    }
    if (kind === "outdated") {
      return {
        key,
        title,
        detail: `Graduated ${formatMonth(student.profile.graduation[0].value)}`,
        buttons: [{ label: "Mark as graduated", onClick: () => onChange("Status updated.", correctField(student, field, "Graduated")) }],
      };
    }
    const { mcatTestDay } = student.profile;
    const detail =
      kind === "unclear"
        ? "Needs a number for the application"
        : field === "mcat" && mcatTestDay !== null
          ? `Test date was ${formatDay(mcatTestDay, now)}`
          : "Left blank on the intake form";
    const label = kind === "unclear" ? "Enter hours" : field === "mcat" ? "Enter score" : field === "gpa" ? "Enter GPA" : "Enter date";
    return { key, title, detail, buttons: [{ label, onClick: () => onOpenForm({ type: "value", field }) }] };
  }

  const rows = [...priority.reasons.map(reasonRow).filter((r) => r !== null), ...issues.map(issueRow)];

  return (
    <>
      <h3 ref={headingRef} tabIndex={-1} className="mb-3 flex items-center gap-2.5 text-lg font-medium outline-none">
        <GroupDot group={priority.group} />
        {GROUP_LABELS[priority.group]}
      </h3>
      {rows.length === 0 && <p className="pb-2">Nothing needs action.</p>}
      <ul>
        {rows.map((row) => (
          <li key={row.key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#dde1de] py-3">
            <div className="min-w-0 flex-[1_1_220px]">
              <p className="font-medium">{row.title}</p>
              <p className="text-[15px] text-muted">{row.detail}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {row.buttons.map(({ label, onClick }) => (
                <button key={label} type="button" className={buttonStyles.dark} onClick={onClick}>{label}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
