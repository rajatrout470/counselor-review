import type { LogEntry, Recorded, Session, Student } from "@/data/types";
import type { IssueField } from "./dataChecks";

// Each edit returns a changed copy of the student. Nothing here saves, so the
// same functions work for buttons, forms and suggestions the counselor accepts.

export function setTaskDone(student: Student, id: string, done: boolean): Student {
  return { ...student, tasks: student.tasks.map((t) => (t.id === id ? { ...t, done } : t)) };
}

export function setDeadlineDone(student: Student, id: string, done: boolean): Student {
  return { ...student, deadlines: student.deadlines.map((d) => (d.id === id ? { ...d, done } : d)) };
}

export function bookSession(student: Student, session: Session): Student {
  const sessions = [...student.sessions, session].sort(
    (a, b) => a.day - b.day || a.time.localeCompare(b.time),
  );
  return { ...student, sessions };
}

export function addLogEntry(student: Student, entry: LogEntry): Student {
  return { ...student, log: [entry, ...student.log].sort((a, b) => b.day - a.day) };
}

function confirmed<T>(value: T): Recorded<T>[] {
  return [{ value, source: "Confirmed by counselor", recordedDay: 0 }];
}

/** Replaces a missing, conflicting or outdated value with the right one. */
export function correctField(student: Student, field: IssueField, value: string): Student {
  const { profile, experience } = student;
  switch (field) {
    case "mcat":
      return { ...student, profile: { ...profile, mcatScores: confirmed(Number(value)) } };
    case "gpa":
      return { ...student, profile: { ...profile, gpa: confirmed(Number(value)) } };
    case "graduation":
      return { ...student, profile: { ...profile, graduation: confirmed(value) } };
    case "status":
      return { ...student, profile: { ...profile, status: value } };
    case "clinical":
    case "research":
    case "volunteering": {
      const activity = experience[field];
      if (!activity) return student;
      return { ...student, experience: { ...experience, [field]: { ...activity, hours: value } } };
    }
  }
}

/** Explains what is wrong with a typed value, or returns null if it's fine. */
export function checkValue(field: IssueField, value: string): string | null {
  const number = Number(value);
  const isNumber = value !== "" && !Number.isNaN(number);
  switch (field) {
    case "mcat":
      return isNumber && Number.isInteger(number) && number >= 472 && number <= 528
        ? null
        : "Enter a whole number from 472 to 528.";
    case "gpa":
      return isNumber && number > 0 && number <= 4 ? null : "Enter a GPA up to 4.0.";
    case "graduation":
      return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? null : "Enter a year and month, such as 2027-05.";
    case "status":
      return value ? null : "Enter their current status.";
    default:
      return /^\d+$/.test(value) ? null : "Enter the hours as a whole number.";
  }
}
