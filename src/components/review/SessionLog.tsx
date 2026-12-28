import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Section, Empty } from "@/components/ui/Section";
import type { LogEntry, Student } from "@/data/types";
import { nameDay } from "@/logic/dates";
import type { OpenForm } from "./EditForm";
import { DatedRow } from "./Layout";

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
      action={<Button variant="quiet" onClick={() => onOpenForm({ type: "note" })}>Add note</Button>}
    >
      {log.length === 0 && <Empty>Nothing here yet.</Empty>}
      <ul>
        {(showsAll ? log : log.slice(0, SHOWN)).map((entry, index) => (
          <DatedRow key={log.length - index} date={nameDay(entry.day, now)}>
            <div>
              <p className="font-medium">{KIND_LABELS[entry.kind]}</p>
              <p className="whitespace-pre-line text-soft wrap-anywhere">{entry.text}</p>
            </div>
          </DatedRow>
        ))}
      </ul>
      {older > 0 && (
        <Button aria-expanded={showsAll} variant="quiet" onClick={() => setShowsAll(!showsAll)}>
          {showsAll ? "Show fewer" : `Show ${older} older`}
        </Button>
      )}
    </Section>
  );
}
