import { fieldStyle } from "@/components/buttonStyles";
import { DialogForm, Field } from "@/components/DialogForm";
import type { Day, Student } from "@/data/types";
import type { IssueField } from "@/logic/dataChecks";
import { daysBetween, formatDay, toDate, toIsoDate, toWeekday } from "@/logic/dates";
import { checkValue } from "@/logic/edits";
import { lastPrepDay } from "@/logic/priority";
import { changes, type Change } from "@/store/api";

export type OpenForm =
  /** With interviewDay, books prep for that interview. */
  | { type: "session"; interviewDay?: Day }
  /** With a title, starts the task from what the student still has to send. */
  | { type: "task"; title?: string }
  | { type: "check-in" | "note" | "deadline" | "interview" }
  | { type: "value"; field: IssueField };

interface Props {
  form: OpenForm;
  student: Student;
  now: Date;
  onSave: (message: string, change: Change) => Promise<void>;
  onClose: () => void;
}

const VALUE_LABELS: Record<IssueField, string> = {
  mcat: "MCAT score",
  gpa: "GPA",
  graduation: "Graduation, such as 2027-05",
  status: "Current status",
  clinical: "Clinical hours",
  research: "Research hours",
  volunteering: "Volunteering hours",
};

const TITLES: Record<OpenForm["type"], string> = {
  session: "Schedule a session",
  "check-in": "Log a check-in",
  note: "Add a note",
  task: "Add a task",
  deadline: "Add a deadline",
  interview: "Add an interview",
  value: "Correct the record",
};

const TEXT_LABELS: Record<OpenForm["type"], string> = {
  session: "Topic",
  "check-in": "What came up?",
  note: "Note",
  task: "What do they owe you?",
  deadline: "What is due?",
  interview: "School",
  value: "",
};

const EMPTY_TEXT: Record<OpenForm["type"], string> = {
  session: "Add a topic.",
  "check-in": "Write a short note first.",
  note: "Write a short note first.",
  task: "Describe the task.",
  deadline: "Describe the deadline.",
  interview: "Add the school.",
  value: "",
};

export function EditForm({ form, student, now, onSave, onClose }: Props) {
  const { type } = form;
  const interviewDay = type === "session" ? form.interviewDay : undefined;
  const isPrep = interviewDay !== undefined;
  const latestDay = isPrep ? lastPrepDay(interviewDay) : Infinity;
  const isWritten = type === "note" || type === "check-in";
  const hasDate = !isWritten && type !== "value";
  const suggestedDay = type === "session" ? Math.min(toWeekday(1, now), latestDay) : 7;

  // An error thrown here is shown in the form.
  async function save(data: FormData) {
    const text = String(data.get("text") ?? "").trim();

    if (form.type === "value") {
      const problem = checkValue(form.field, text);
      if (problem) throw new Error(problem);
      return onSave(`${VALUE_LABELS[form.field].split(",")[0]} saved.`, changes.field(form.field, text));
    }
    if (!text && !isPrep) throw new Error(EMPTY_TEXT[form.type]);
    if (form.type === "note") return onSave("Note added.", changes.log("note", text));
    if (form.type === "check-in") return onSave("Check-in logged.", changes.log("check-in", text));

    const day = -daysBetween(String(data.get("date")), now);
    if (Number.isNaN(day)) throw new Error("Choose a date.");
    if (day < 0) throw new Error("Choose today or a later date.");
    switch (form.type) {
      case "task":
        return onSave("Task added.", changes.task(text, day));
      case "deadline":
        return onSave("Deadline added.", changes.deadline(text, day));
      case "interview":
        return onSave("Interview added.", changes.interview(text, day));
      case "session": {
        const time = String(data.get("time"));
        if (!time) throw new Error("Choose a time.");
        if (isPrep && day > latestDay) {
          throw new Error(`The interview is ${formatDay(interviewDay, now)}. Choose a date before it.`);
        }
        const topic = isPrep ? "Interview prep" : text;
        return onSave(`Session booked for ${formatDay(day, now)}.`, changes.session({ day, time, topic }));
      }
    }
  }

  return (
    <DialogForm title={isPrep ? "Schedule interview prep" : TITLES[type]} submitLabel="Save" onSubmit={save} onClose={onClose}>
      <p className="-mt-3 text-muted">
        {student.name}{isPrep && `, interview on ${formatDay(interviewDay, now)}`}
      </p>
      {isWritten && (
        <Field label={TEXT_LABELS[type]}>
          <textarea name="text" rows={5} maxLength={5000} className={`${fieldStyle} py-2.5`} />
        </Field>
      )}
      {type === "value" && (
        <Field label={VALUE_LABELS[form.field]} className="max-w-60">
          <input name="text" inputMode={form.field === "status" ? "text" : "decimal"} autoComplete="off" className={fieldStyle} />
        </Field>
      )}
      {hasDate && !isPrep && (
        <Field label={TEXT_LABELS[type]}>
          <input name="text" maxLength={200} autoComplete="off" defaultValue={form.type === "task" ? form.title : undefined} className={fieldStyle} />
        </Field>
      )}
      {hasDate && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={type === "task" || type === "deadline" ? "Due date" : "Date"}>
            <input name="date" type="date" min={toIsoDate(now)} defaultValue={toIsoDate(toDate(suggestedDay, now))} className={fieldStyle} />
          </Field>
          {type === "session" && (
            <Field label="Time"><input name="time" type="time" defaultValue="15:00" className={fieldStyle} /></Field>
          )}
        </div>
      )}
    </DialogForm>
  );
}
