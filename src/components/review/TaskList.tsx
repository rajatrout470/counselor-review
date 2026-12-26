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

export function TaskList({ student, now, isSaving, onChange, onOpenForm }: Props) {
  const tasks = [...student.tasks].sort((a, b) => Number(a.done) - Number(b.done) || a.dueDay - b.dueDay);

  return (
    <section>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
        <h3 className="text-heading font-medium">Tasks {student.name.split(" ")[0]} owes you</h3>
        <button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "task" })}>Add task</button>
      </div>
      {tasks.length === 0 && <p className="border-t border-line py-3 text-muted">Nothing outstanding.</p>}
      <ul>
        {tasks.map((task) => {
          const isLate = !task.done && task.dueDay < 0;
          return (
            <li key={task.id} className="border-t border-line">
              <label className="flex min-h-10.5 pointer-coarse:min-h-12 cursor-pointer items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={task.done}
                  disabled={isSaving}
                  onChange={() =>
                    onChange(`${task.title} ${task.done ? "reopened" : "received"}.`, changes.taskDone(task.id, !task.done))
                  }
                  className={checkboxStyle}
                />
                <span className={`flex-1 ${task.done ? "text-muted" : ""}`}>{task.title}</span>
                <span className={`text-meta whitespace-nowrap ${isLate ? "font-medium text-danger" : "text-muted"}`}>
                  {task.done ? "Received" : `${isLate ? "Was due" : "Due"} ${formatDay(task.dueDay, now)}`}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
