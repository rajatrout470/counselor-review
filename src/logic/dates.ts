import type { Day, Student } from "@/data/types";

/** The calendar date for a relative day, at midnight local time. */
export function toDate(day: Day, today: Date): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + day);
}

/** Such as "Mon 28 Dec". */
export function formatDay(day: Day, today: Date): string {
  const date = toDate(day, today);
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
  const month = date.toLocaleDateString("en-US", { month: "short" });
  return `${weekday} ${date.getDate()} ${month}`;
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
function toWeekday(day: Day, today: Date): Day {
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
