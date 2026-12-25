import type { Student } from "@/data/types";
import { formatDay } from "@/logic/dates";
import { setTaskDone } from "@/logic/edits";

interface Props {
  student: Student;
  now: Date;
  onChange: (message: string, student: Student) => void;
}

export function TaskList({ student, now, onChange }: Props) {
  if (student.tasks.length === 0) return null;
  const tasks = [...student.tasks].sort((a, b) => Number(a.done) - Number(b.done) || a.dueDay - b.dueDay);

  return (
    <section>
      <h3 className="mb-2 text-lg font-medium">Tasks {student.name.split(" ")[0]} owes you</h3>
      <ul>
        {tasks.map((task) => {
          const isLate = !task.done && task.dueDay < 0;
          return (
            <li key={task.id} className="border-t border-line">
              <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() =>
                    onChange(`${task.title} ${task.done ? "reopened" : "received"}.`, setTaskDone(student, task.id, !task.done))
                  }
                  className="size-[22px] flex-none cursor-pointer accent-ink"
                />
                <span className={`flex-1 ${task.done ? "text-muted" : ""}`}>{task.title}</span>
                <span className={`text-[15px] whitespace-nowrap ${isLate ? "font-medium text-[#b3300a]" : "text-muted"}`}>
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
