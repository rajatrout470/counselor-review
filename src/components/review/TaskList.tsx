import { useState } from "react";
import { buttonStyles, checkboxStyle } from "@/components/buttonStyles";
import type { Student, Task } from "@/data/types";
import { formatDay } from "@/logic/dates";
import { changes, type Change } from "@/store/api";
import type { OpenForm } from "./EditForm";
import { emptyStyle, Section } from "./Layout";

interface Props {
  student: Student;
  now: Date;
  isSaving: boolean;
  onChange: (message: string, change: Change) => void;
  onOpenForm: (form: OpenForm) => void;
}

/** What the student still owes. Received ones fold away, since nobody has to act on them. */
export function TaskList({ student, now, isSaving, onChange, onOpenForm }: Props) {
  const [showsReceived, setShowsReceived] = useState(false);
  const tasks = [...student.tasks].sort((a, b) => a.dueDay - b.dueDay);
  const open = tasks.filter((t) => !t.done);
  const received = tasks.filter((t) => t.done);

  function row(task: Task) {
    const isLate = !task.done && task.dueDay < 0;
    return (
      <li key={task.id} className="border-t border-line">
        <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
          <input
            type="checkbox"
            checked={task.done}
            disabled={isSaving}
            onChange={() =>
              onChange(`${task.title} ${task.done ? "reopened" : "received"}.`, changes.taskDone(task.id, !task.done))
            }
            className={checkboxStyle}
          />
          <span className={`min-w-0 flex-1 wrap-anywhere ${task.done ? "text-muted" : "font-medium"}`}>{task.title}</span>
          <span className={`text-meta whitespace-nowrap ${isLate ? "font-medium text-danger" : "text-muted"}`}>
            {task.done ? "Received" : `${isLate ? "Was due" : "Due"} ${formatDay(task.dueDay, now)}`}
          </span>
        </label>
      </li>
    );
  }

  return (
    <Section
      title={`Tasks ${student.name.split(" ")[0]} owes you`}
      action={<button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "task" })}>Add task</button>}
    >
      {open.length === 0 && <p className={emptyStyle}>Nothing outstanding.</p>}
      <ul>{open.map(row)}</ul>
      {received.length > 0 && (
        <>
          {showsReceived && <ul>{received.map(row)}</ul>}
          <button type="button" aria-expanded={showsReceived} className={buttonStyles.quiet} onClick={() => setShowsReceived(!showsReceived)}>
            {showsReceived ? "Hide received" : `Show ${received.length} received`}
          </button>
        </>
      )}
    </Section>
  );
}
