import { useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import type { LogEntry, Student } from "@/data/types";
import { formatDay } from "@/logic/dates";
import type { OpenForm } from "./EditForm";
import { DatedRow, emptyStyle, Section } from "./Layout";

interface Props {
  student: Student;
  now: Date;
  onOpenForm: (form: OpenForm) => void;
}

const KIND_LABELS: Record<LogEntry["kind"], string> = { session: "Session", "check-in": "Check-in", note: "Note" };

/** Enough to remember where things stood. */
const SHOWN = 3;

export function SessionLog({ student, now, onOpenForm }: Props) {
  const [showsAll, setShowsAll] = useState(false);
  const { log } = student;
  const older = log.length - SHOWN;

  return (
    <Section
      title="Past sessions and notes"
      action={<button type="button" className={buttonStyles.quiet} onClick={() => onOpenForm({ type: "note" })}>Add note</button>}
    >
      {log.length === 0 && <p className={emptyStyle}>Nothing here yet.</p>}
      <ul>
        {(showsAll ? log : log.slice(0, SHOWN)).map((entry, index) => (
          <DatedRow key={log.length - index} date={entry.day === 0 ? "Today" : formatDay(entry.day, now)}>
            <div>
              <p className="font-medium">{KIND_LABELS[entry.kind]}</p>
              <p className="whitespace-pre-line text-soft wrap-anywhere">{entry.text}</p>
            </div>
          </DatedRow>
        ))}
      </ul>
      {older > 0 && (
        <button type="button" aria-expanded={showsAll} className={buttonStyles.quiet} onClick={() => setShowsAll(!showsAll)}>
          {showsAll ? "Show fewer" : `Show ${older} older`}
        </button>
      )}
    </Section>
  );
}
