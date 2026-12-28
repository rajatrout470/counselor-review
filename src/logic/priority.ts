import type { Day, Student } from "@/data/types";
import { findDataIssues } from "./dataChecks";

export type Group = "now" | "week" | "track";

export type ReasonKind =
  | "interview"
  | "deadline"
  | "overdue"
  | "quiet"
  | "no-session"
  | "data";

export interface Reason {
  kind: ReasonKind;
  points: number;
  text: string;
  /** The task or deadline this is about, if there is one. */
  itemId?: string;
}

export interface Priority {
  score: number;
  group: Group;
  /** Highest points first. */
  reasons: Reason[];
}

// The order of these weights is the point: what can't be recovered comes first.
// A missed interview or deadline is gone, while a late task can still be done.
const POINTS = {
  interview: 60,
  deadline: 60,
  overdue: 20, // plus one per day late, up to MAX_LATE_POINTS
  quiet: 15,
  noSession: 10,
  data: 10,
};
const MAX_LATE_POINTS = 15;

const SOON_DAYS = 7;
const QUIET_DAYS = 21;
/** Prep from longer ago was probably for an earlier interview. */
const PREP_LASTS_DAYS = 14;

const NOW_SCORE = 50;
const WEEK_SCORE = 20;

function days(count: number): string {
  return count === 1 ? "1 day" : `${count} days`;
}

function inDays(day: number): string {
  return day === 0 ? "today" : `in ${days(day)}`;
}

function isSoon(day: number): boolean {
  return day >= 0 && day <= SOON_DAYS;
}

/** Prep has to be the day before at the latest, unless the interview is today. */
export function lastPrepDay(interviewDay: Day): Day {
  return Math.max(interviewDay - 1, 0);
}

/** Whether to suggest any session. Booking interview prep fixes this too, so that comes first. */
export function asksForSession({ reasons }: Priority): boolean {
  const has = (kind: ReasonKind) => reasons.some((r) => r.kind === kind);
  return has("no-session") && !has("interview");
}

export function getPriority(student: Student, today: Date): Priority {
  const reasons: Reason[] = [];

  const interview = student.interviews
    .filter((i) => isSoon(i.day))
    .sort((a, b) => a.day - b.day)[0];
  if (interview) {
    const isPrepared = student.sessions.some(
      (s) => /prep/i.test(s.topic) && s.day >= -PREP_LASTS_DAYS && s.day <= lastPrepDay(interview.day),
    );
    if (!isPrepared) {
      reasons.push({
        kind: "interview",
        points: POINTS.interview,
        text: `Interview ${inDays(interview.day)}, no prep session`,
      });
    }
  }

  const deadline = student.deadlines
    .filter((d) => !d.done && isSoon(d.day))
    .sort((a, b) => a.day - b.day)[0];
  if (deadline) {
    const verb = deadline.title.endsWith("closes") ? "" : "due ";
    reasons.push({
      kind: "deadline",
      points: POINTS.deadline,
      text: `${deadline.title} ${verb}${inDays(deadline.day)}`,
      itemId: deadline.id,
    });
  }

  // Only the latest task counts, so several small ones can't outrank an interview.
  const overdue = student.tasks
    .filter((t) => !t.done && t.dueDay < 0)
    .sort((a, b) => a.dueDay - b.dueDay)[0];
  if (overdue) {
    const daysLate = -overdue.dueDay;
    reasons.push({
      kind: "overdue",
      points: POINTS.overdue + Math.min(daysLate, MAX_LATE_POINTS),
      text: `${overdue.title} ${days(daysLate)} overdue`,
      itemId: overdue.id,
    });
  }

  const contactDays = student.log.filter((e) => e.kind !== "note").map((e) => e.day);
  if (contactDays.length === 0) {
    reasons.push({ kind: "quiet", points: POINTS.quiet, text: "No contact yet" });
  } else {
    const daysQuiet = -Math.max(...contactDays);
    if (daysQuiet >= QUIET_DAYS) {
      reasons.push({ kind: "quiet", points: POINTS.quiet, text: `No contact in ${days(daysQuiet)}` });
    }
  }

  if (!student.sessions.some((s) => s.day >= 0)) {
    reasons.push({ kind: "no-session", points: POINTS.noSession, text: "No session booked" });
  }

  const issues = findDataIssues(student, today);
  if (issues.length > 0) {
    reasons.push({ kind: "data", points: POINTS.data, text: issues[0].title });
  }

  reasons.sort((a, b) => b.points - a.points);
  const score = reasons.reduce((sum, r) => sum + r.points, 0);
  const group = score >= NOW_SCORE ? "now" : score >= WEEK_SCORE ? "week" : "track";
  return { score, group, reasons };
}
