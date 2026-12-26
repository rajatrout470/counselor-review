import type { Deadline, Essay, Interview, LogEntry, Recorded, Session, Student, StudentDetails, Task, WorkActivity } from "@/data/types";
import type { IssueField } from "./dataChecks";

// Each edit returns a changed copy of the student. Nothing here saves: the
// server applies these and stores the result.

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

export function addTask(student: Student, task: Task): Student {
  return { ...student, tasks: [...student.tasks, task] };
}

export function addDeadline(student: Student, deadline: Deadline): Student {
  return { ...student, deadlines: [...student.deadlines, deadline].sort((a, b) => a.day - b.day) };
}

export function addInterview(student: Student, interview: Interview): Student {
  return { ...student, interviews: [...student.interviews, interview].sort((a, b) => a.day - b.day) };
}

/** Replaces the item with the same ID, or adds it at the end. */
function put<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item];
}

export function putEssay(student: Student, essay: Essay): Student {
  return { ...student, essays: put(student.essays, essay) };
}

export function removeEssay(student: Student, id: string): Student {
  return { ...student, essays: student.essays.filter((e) => e.id !== id) };
}

export function putActivity(student: Student, activity: WorkActivity): Student {
  return { ...student, activities: put(student.activities, activity) };
}

export function removeActivity(student: Student, id: string): Student {
  return { ...student, activities: student.activities.filter((a) => a.id !== id) };
}

export function getDetails({ name, pronouns, stage, goals, profile }: Student): StudentDetails {
  const { degree, cycle, reapplicant } = goals;
  const { status, school, homeState } = profile;
  return { name, pronouns, stage, degree, cycle, reapplicant, status, school, major: profile.degree, homeState };
}

export function setDetails(student: Student, details: StudentDetails): Student {
  const { name, pronouns, stage, degree, cycle, reapplicant, status, school, major, homeState } = details;
  return {
    ...student,
    name,
    pronouns,
    stage,
    goals: { ...student.goals, degree, cycle, reapplicant },
    profile: { ...student.profile, status, school, degree: major, homeState },
  };
}

/** A new record with only the basics. Whatever is missing gets flagged as usual. */
export function newStudent(id: string, details: StudentDetails): Student {
  const blank: Student = {
    id, name: "", pronouns: "", stage: details.stage, intakeDay: 0,
    profile: { homeState: null, status: "", school: "", degree: "", gpa: [], graduation: [], mcatScores: [], mcatTestDay: null },
    experience: { clinical: null, research: null, volunteering: null, leadership: null, awards: null, employment: null },
    goals: { degree: details.degree, reapplicant: false, cycle: details.cycle, specialties: [], targets: [] },
    answers: { goal: null, values: null, helpWanted: null },
    tasks: [], deadlines: [], interviews: [], sessions: [], log: [], essays: [], activities: [],
  };
  return setDetails(blank, details);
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
