import type { Day, Recorded, Student } from "@/data/types";

/** The calendar date for a relative day, at midnight local time. */
export function toDate(day: Day, today: Date): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + day);
}

/** Such as "2026-12-28", the format date inputs use. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Reads "2026-12-28" as midnight local time. Null if it isn't a real date. */
export function fromIsoDate(isoDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return toIsoDate(date) === isoDate ? date : null;
}

/** The Monday that starts this week, as an ISO date. */
export function mondayOf(date: Date): string {
  return toIsoDate(toDate(-((date.getDay() + 6) % 7), date));
}

/** Whole days from an ISO date until today. NaN if the text isn't a date. */
export function daysBetween(isoDate: string, today: Date): number {
  const [year, month, date] = isoDate.split("-").map(Number);
  // UTC days are always 24 hours, so clock changes can't skew the count.
  const start = Date.UTC(year, month - 1, date);
  const end = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((end - start) / 86_400_000);
}

/** Moves every date in a record, for when real days have passed since it was saved. */
export function shiftDays(student: Student, by: number): Student {
  const move = <T extends { day: Day }>(item: T): T => ({ ...item, day: item.day + by });
  const record = <T>(items: Recorded<T>[]) =>
    items.map((r) => ({ ...r, recordedDay: r.recordedDay + by }));
  const { profile } = student;
  return {
    ...student,
    intakeDay: student.intakeDay + by,
    profile: {
      ...profile,
      gpa: record(profile.gpa),
      graduation: record(profile.graduation),
      mcatScores: record(profile.mcatScores),
      mcatTestDay: profile.mcatTestDay === null ? null : profile.mcatTestDay + by,
    },
    tasks: student.tasks.map((t) => ({ ...t, dueDay: t.dueDay + by })),
    deadlines: student.deadlines.map(move),
    interviews: student.interviews.map(move),
    sessions: student.sessions.map(move),
    log: student.log.map(move),
  };
}

/** Such as "Mon 28 Dec". */
export function formatDay(day: Day, today: Date): string {
  const date = toDate(day, today);
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
  const month = date.toLocaleDateString("en-US", { month: "short" });
  return `${weekday} ${date.getDate()} ${month}`;
}

/** Such as "Mon 28 Dec", or "Today". */
export function nameDay(day: Day, today: Date): string {
  return day === 0 ? "Today" : formatDay(day, today);
}

/** Such as "Tomorrow", "In 5 days" or "2 days ago". */
export function describeDay(day: Day): string {
  if (day === 0) return "Today";
  if (day === 1) return "Tomorrow";
  if (day === -1) return "Yesterday";
  return day > 0 ? `In ${day} days` : `${-day} days ago`;
}

/** Turns "2027-05" into "May 2027". */
export function formatMonth(yearAndMonth: string): string {
  const [year, month] = yearAndMonth.split("-").map(Number);
  return new Date(year, month - 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** Turns "16:00" into "4 pm" and "09:30" into "9:30 am". */
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  return `${hour % 12 || 12}${minutes} ${hour < 12 ? "am" : "pm"}`;
}

function isWeekend(day: Day, today: Date): boolean {
  const weekday = toDate(day, today).getDay();
  return weekday === 0 || weekday === 6;
}

/** Steps away from today until the day is a weekday. */
export function toWeekday(day: Day, today: Date): Day {
  const step = day < 0 ? -1 : 1;
  let result = day;
  while (isWeekend(result, today)) result += step;
  return result;
}

/**
 * Relative days can land on a weekend depending on when the demo is opened.
 * Moves interviews and sessions to a weekday, since nobody books those on a
 * Sunday. Tasks and deadlines stay put because they can fall on any day.
 */
export function avoidWeekends(student: Student, today: Date): Student {
  return {
    ...student,
    interviews: student.interviews.map((i) => ({ ...i, day: toWeekday(i.day, today) })),
    sessions: student.sessions.map((s) => ({ ...s, day: toWeekday(s.day, today) })),
    log: student.log.map((entry) =>
      entry.kind === "session" ? { ...entry, day: toWeekday(entry.day, today) } : entry,
    ),
  };
}
