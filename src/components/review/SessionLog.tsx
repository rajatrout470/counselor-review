import { buttonStyles } from "@/components/buttonStyles";
import type { Student } from "@/data/types";
import { formatDay, formatTime } from "@/logic/dates";
import type { OpenForm } from "./EditForm";

interface Props {
  student: Student;
  now: Date;
  onOpenForm: (form: OpenForm) => void;
}

export function SessionLog({ student, now, onOpenForm }: Props) {
  const upcoming = student.sessions.filter((s) => s.day >= 0);

  return (
    <section>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
        <h3 className="text-heading font-medium">Sessions and notes</h3>
        <span className="flex gap-4">
          <button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "session" })}>Schedule</button>
          <button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "note" })}>Add note</button>
        </span>
      </div>
      {upcoming.length + student.log.length === 0 && <p className="border-t border-line py-3 text-muted">Nothing here yet.</p>}
      <ul>
        {upcoming.map((session) => (
          <li key={`${session.day}-${session.time}-${session.topic}`} className="border-t border-line py-3">
            <p className="font-medium">Next: {formatDay(session.day, now)}, {formatTime(session.time)}</p>
            <p className="text-soft">{session.topic}</p>
          </li>
        ))}
        {student.log.map((entry, index) => (
          <li key={student.log.length - index} className="border-t border-line py-3">
            <p className="font-medium">
              {entry.day === 0 ? "Today" : formatDay(entry.day, now)}, {entry.kind}
            </p>
            <p className="whitespace-pre-line text-soft">{entry.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
