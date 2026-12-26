import { buttonStyles, checkboxStyle } from "@/components/buttonStyles";
import type { Student } from "@/data/types";
import { formatDay } from "@/logic/dates";
import { changes, type Change } from "@/store/api";
import type { OpenForm } from "./EditForm";

interface Props {
  student: Student;
  now: Date;
  isSaving: boolean;
  onChange: (message: string, change: Change) => void;
  onOpenForm: (form: OpenForm) => void;
}

/** Dates set by schools and test makers, which can't be moved. */
export function DateList({ student, now, isSaving, onChange, onOpenForm }: Props) {
  const interviews = student.interviews.filter((i) => i.day >= 0);
  const deadlines = student.deadlines.filter((d) => !d.done || d.day >= 0);

  return (
    <section>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
        <h3 className="text-heading font-medium">Key dates</h3>
        <span className="flex gap-4">
          <button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "deadline" })}>Add deadline</button>
          <button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "interview" })}>Add interview</button>
        </span>
      </div>
      {interviews.length + deadlines.length === 0 && <p className="border-t border-line py-3 text-muted">No interviews or deadlines coming up.</p>}
      <ul>
        {interviews.map((interview, index) => (
          <li key={index} className="flex min-h-10.5 pointer-coarse:min-h-12 items-center justify-between gap-3 border-t border-line py-2">
            <span>Interview, {interview.school}</span>
            <span className="text-meta whitespace-nowrap text-muted">{formatDay(interview.day, now)}</span>
          </li>
        ))}
        {deadlines.map((deadline) => {
          const isLate = !deadline.done && deadline.day < 0;
          return (
            <li key={deadline.id} className="border-t border-line">
              <label className="flex min-h-10.5 pointer-coarse:min-h-12 cursor-pointer items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={deadline.done}
                  disabled={isSaving}
                  onChange={() =>
                    onChange(
                      `${deadline.title} ${deadline.done ? "reopened" : "marked done"}.`,
                      changes.deadlineDone(deadline.id, !deadline.done),
                    )
                  }
                  className={checkboxStyle}
                />
                <span className={`flex-1 ${deadline.done ? "text-muted" : ""}`}>{deadline.title}</span>
                <span className={`text-meta whitespace-nowrap ${isLate ? "font-medium text-danger" : "text-muted"}`}>
                  {deadline.done ? "Done" : `${isLate ? "Was due" : "Due"} ${formatDay(deadline.day, now)}`}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
