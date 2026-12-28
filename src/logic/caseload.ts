import type { Day, SavedStudent, Stage, Student } from "@/data/types";
import { findDataIssues, type DataIssue } from "./dataChecks";
import { formatTime } from "./dates";
import { getPriority, type Group, type Priority } from "./priority";

export const GROUP_LABELS: Record<Group, string> = {
  now: "Needs attention now",
  week: "Check in this week",
  track: "On track",
};

export const STAGE_LABELS: Record<Stage, string> = {
  "mcat-prep": "MCAT prep",
  essays: "Essays",
  submitted: "Submitted",
  interviewing: "Interviewing",
  decision: "Decision",
};
export const STAGE_FILTERS = { all: "All stages", ...STAGE_LABELS };

/** Ignores case and accents, so "tomas" finds Tomás. */
function simplify(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function matchesSearch(text: string, query: string): boolean {
  return simplify(text).includes(simplify(query.trim()));
}

/** A student with everything worked out about them today. */
export interface CaseloadEntry {
  student: SavedStudent;
  priority: Priority;
  issues: DataIssue[];
}

/** The day of the next interview or open deadline, used to break ties. */
function nextFixedDay({ interviews, deadlines }: Student): Day {
  const days = [
    ...interviews.map((i) => i.day),
    ...deadlines.filter((d) => !d.done).map((d) => d.day),
  ].filter((day) => day >= 0);
  return Math.min(...days, Infinity);
}

/** Every student, most urgent first. */
export function buildCaseload(students: SavedStudent[], today: Date): CaseloadEntry[] {
  return students
    .map((student) => ({
      student,
      priority: getPriority(student, today),
      issues: findDataIssues(student, today),
    }))
    .sort((a, b) => {
      if (a.priority.score !== b.priority.score) return b.priority.score - a.priority.score;
      const dayA = nextFixedDay(a.student);
      const dayB = nextFixedDay(b.student);
      if (dayA !== dayB) return dayA - dayB;
      return a.student.name.localeCompare(b.student.name);
    });
}

export interface UpcomingEvent {
  key: string;
  studentId: string;
  day: Day;
  name: string;
  text: string;
}

/** Interviews, open deadlines and sessions from today through the given day. */
export function getUpcoming(caseload: CaseloadEntry[], lastDay: Day): UpcomingEvent[] {
  return caseload
    .flatMap(({ student }) => {
      const { id, name } = student;
      return [
        ...student.interviews.map((i) => ({ key: `${id}-interview-${i.day}`, studentId: id, day: i.day, name, text: `Interview, ${i.school}` })),
        ...student.deadlines.filter((d) => !d.done).map((d) => ({ key: d.id, studentId: id, day: d.day, name, text: d.title })),
        ...student.sessions.map((s) => ({ key: `${id}-session-${s.day}-${s.time}`, studentId: id, day: s.day, name, text: `${formatTime(s.time)} session: ${s.topic}` })),
      ];
    })
    .filter((event) => event.day >= 0 && event.day <= lastDay)
    .sort((a, b) => a.day - b.day);
}
