import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Field";
import { Section, Empty } from "@/components/ui/Section";
import type { Student, Task } from "@/data/types";
import { formatDay } from "@/logic/dates";
import { firstName } from "@/logic/text";
import { changes, type Change } from "@/store/api";
import type { OpenForm } from "./EditForm";

interface Props {
  student: Student;
  /** Tasks and deadlines already in the list of things to do, so not repeated here. */
  flagged: ReadonlySet<string>;
  now: Date;
  isSaving: boolean;
  onChange: (message: string, change: Change) => void;
  onOpenForm: (form: OpenForm) => void;
}

/** What the student still owes. Received ones fold away, since nobody has to act on them. */
export function TaskList({ student, flagged, now, isSaving, onChange, onOpenForm }: Props) {
  const [showsReceived, setShowsReceived] = useState(false);
  const tasks = [...student.tasks].sort((a, b) => a.dueDay - b.dueDay);
  const open = tasks.filter((t) => !t.done && !flagged.has(t.id));
  const hasFlagged = tasks.some((t) => flagged.has(t.id));
  const received = tasks.filter((t) => t.done);

  function row(task: Task) {
    const isLate = !task.done && task.dueDay < 0;
    return (
      <li key={task.id} className="border-t border-line">
        <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
          <Checkbox
            checked={task.done}
            disabled={isSaving}
            onChange={() =>
              onChange(`${task.title} ${task.done ? "reopened" : "received"}.`, changes.taskDone(task.id, !task.done))
            }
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
      title={`Tasks ${firstName(student)} owes you`}
      action={<Button variant="quiet" onClick={() => onOpenForm({ type: "task" })}>Add task</Button>}
    >
      {open.length === 0 && <Empty>{hasFlagged ? "Nothing else outstanding." : "Nothing outstanding."}</Empty>}
      <ul>{open.map(row)}</ul>
      {received.length > 0 && (
        <>
          {showsReceived && <ul>{received.map(row)}</ul>}
          <Button aria-expanded={showsReceived} variant="quiet" onClick={() => setShowsReceived(!showsReceived)}>
            {showsReceived ? "Hide received" : `Show ${received.length} received`}
          </Button>
        </>
      )}
    </Section>
  );
}
