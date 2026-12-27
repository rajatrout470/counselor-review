import { checkboxStyle } from "@/components/buttonStyles";
import type { Student } from "@/data/types";
import { describeDay, formatDay, formatTime } from "@/logic/dates";
import { changes, type Change } from "@/store/api";
import { AddMenu } from "./AddMenu";
import type { OpenForm } from "./EditForm";
import { DatedRow, emptyStyle, Section } from "./Layout";

interface Props {
  student: Student;
  now: Date;
  isSaving: boolean;
  onChange: (message: string, change: Change) => void;
  onOpenForm: (form: OpenForm) => void;
}

/** Interviews, sessions and deadlines together, in the order they happen. */
export function DateList({ student, now, isSaving, onChange, onOpenForm }: Props) {
  const items = [
    ...student.interviews.filter((i) => i.day >= 0).map((i, n) => ({ key: `interview-${n}`, day: i.day, title: `Interview, ${i.school}`, time: null, deadline: null })),
    ...student.sessions.filter((s) => s.day >= 0).map((s, n) => ({ key: `session-${n}`, day: s.day, title: `Session with you, ${s.topic}`, time: s.time, deadline: null })),
    ...student.deadlines.filter((d) => !d.done || d.day >= 0).map((d) => ({ key: d.id, day: d.day, title: d.title, time: null, deadline: d })),
  ].sort((a, b) => a.day - b.day);

  return (
    <Section
      title="Coming up"
      action={
        <AddMenu
          label="Add date"
          items={[
            { label: "Session with you", onSelect: () => onOpenForm({ type: "session" }) },
            { label: "Interview", onSelect: () => onOpenForm({ type: "interview" }) },
            { label: "Deadline", onSelect: () => onOpenForm({ type: "deadline" }) },
          ]}
        />
      }
    >
      {items.length === 0 && <p className={emptyStyle}>No sessions, interviews or deadlines.</p>}
      <ul>
        {items.map(({ key, day, title, time, deadline }) => {
          const isLate = day < 0 && !deadline?.done;
          return (
            <DatedRow key={key} date={formatDay(day, now)} isLate={isLate}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className={`wrap-anywhere ${deadline?.done ? "text-muted" : "font-medium"}`}>{title}</p>
                  <p className={`text-meta ${isLate ? "font-medium text-danger" : "text-muted"}`}>
                    {deadline && "Deadline, "}{deadline ? describeDay(day).toLowerCase() : describeDay(day)}{time && `, ${formatTime(time)}`}
                  </p>
                </div>
                {deadline && (
                  <label className="-my-2 flex min-h-10 flex-none cursor-pointer items-center gap-2 pointer-coarse:min-h-11">
                    <input
                      type="checkbox"
                      checked={deadline.done}
                      disabled={isSaving}
                      onChange={() =>
                        onChange(
                          `${title} ${deadline.done ? "reopened" : "marked done"}.`,
                          changes.deadlineDone(deadline.id, !deadline.done),
                        )
                      }
                      className={checkboxStyle}
                    />
                    Done<span className="sr-only">: {title}</span>
                  </label>
                )}
              </div>
            </DatedRow>
          );
        })}
      </ul>
    </Section>
  );
}
