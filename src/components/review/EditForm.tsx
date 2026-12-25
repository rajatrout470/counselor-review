import { useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import type { Day, Student } from "@/data/types";
import type { IssueField } from "@/logic/dataChecks";
import { daysBetween, formatDay, toDate, toIsoDate, toWeekday } from "@/logic/dates";
import { addLogEntry, bookSession, checkValue, correctField } from "@/logic/edits";
import { lastPrepDay } from "@/logic/priority";

export type OpenForm =
  /** With interviewDay, books prep for that interview. */
  | { type: "session"; interviewDay?: Day }
  | { type: "check-in" }
  | { type: "note" }
  | { type: "value"; field: IssueField };

interface Props {
  form: OpenForm;
  student: Student;
  now: Date;
  onSave: (message: string, student: Student) => void;
  onCancel: () => void;
}

const FIELD = "mt-1 block min-h-11 w-full rounded-[14px] border border-[#858c88] bg-white px-3.5 text-base";

const VALUE_LABELS: Record<IssueField, string> = {
  mcat: "MCAT score",
  gpa: "GPA",
  graduation: "Graduation, such as 2027-05",
  status: "Current status",
  clinical: "Clinical hours",
  research: "Research hours",
  volunteering: "Volunteering hours",
};

export function EditForm({ form, student, now, onSave, onCancel }: Props) {
  const interviewDay = form.type === "session" ? form.interviewDay : undefined;
  const latestDay = interviewDay === undefined ? Infinity : lastPrepDay(interviewDay);
  const suggestedDay = Math.min(toWeekday(1, now), latestDay);
  const [date, setDate] = useState(toIsoDate(toDate(suggestedDay, now)));
  const [time, setTime] = useState("15:00");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  function save(event: React.FormEvent) {
    event.preventDefault();
    const value = text.trim();

    if (form.type === "session") {
      const day = -daysBetween(date, now);
      if (Number.isNaN(day) || !time) return setError("Choose a date and time.");
      if (day < 0) return setError("Choose today or a later date.");
      if (interviewDay !== undefined && day > latestDay) {
        return setError(`The interview is ${formatDay(interviewDay, now)}. Choose a date before it.`);
      }
      const topic = interviewDay === undefined ? value : "Interview prep";
      if (!topic) return setError("Add a topic.");
      return onSave(`Session booked for ${formatDay(day, now)}.`, bookSession(student, { day, time, topic }));
    }

    if (form.type === "value") {
      const problem = checkValue(form.field, value);
      if (problem) return setError(problem);
      return onSave(`${VALUE_LABELS[form.field].split(",")[0]} saved.`, correctField(student, form.field, value));
    }

    if (!value) return setError("Write a short note first.");
    const message = form.type === "note" ? "Note added." : "Check-in logged.";
    onSave(message, addLogEntry(student, { day: 0, kind: form.type, text: value }));
  }

  const title = {
    session: interviewDay === undefined ? "Schedule a session" : "Schedule interview prep",
    "check-in": "Log a check-in",
    note: "Add a note",
    value: "Correct the record",
  }[form.type];

  return (
    <form onSubmit={save} noValidate className="mt-2 flex flex-col gap-3 rounded-[18px] bg-white p-4.5 text-[15px]">
      <p className="text-base font-medium">{title}</p>

      {form.type === "session" && (
        <div className="flex flex-wrap gap-3">
          <label className="flex-[1_1_150px]">
            Date
            <input autoFocus type="date" min={toIsoDate(now)} value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} />
          </label>
          <label className="flex-[1_1_120px]">
            Time
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={FIELD} />
          </label>
          {interviewDay === undefined && (
            <label className="flex-[2_1_200px]">
              Topic
              <input type="text" value={text} onChange={(e) => setText(e.target.value)} className={FIELD} />
            </label>
          )}
        </div>
      )}

      {(form.type === "note" || form.type === "check-in") && (
        <label>
          {form.type === "note" ? "Note" : "What came up?"}
          <textarea autoFocus rows={3} value={text} onChange={(e) => setText(e.target.value)} className={`${FIELD} py-2.5`} />
        </label>
      )}

      {form.type === "value" && (
        <label className="max-w-60">
          {VALUE_LABELS[form.field]}
          <input autoFocus type="text" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} className={FIELD} />
        </label>
      )}

      <p role="alert" className="font-medium text-[#b3300a] empty:hidden">{error}</p>
      <div className="flex gap-4 text-base">
        <button type="submit" className={buttonStyles.primary}>Save</button>
        <button type="button" className={buttonStyles.quiet} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
