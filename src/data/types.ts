/**
 * A day relative to today: 0 is today, 3 is in three days, -9 was nine days ago.
 * Records use relative days so the demo never goes out of date.
 */
export type Day = number;

/**
 * A value, where it came from and when it was recorded. Fields that can disagree hold a list of
 * these: an empty list means missing, and different values mean a conflict.
 */
export interface Recorded<T> {
  value: T;
  source: string;
  recordedDay: Day;
}

export type Stage =
  | "mcat-prep"
  | "essays"
  | "submitted"
  | "interviewing"
  | "decision";

export type TargetDegree = "MD" | "DO" | "MD/PhD";

export interface Profile {
  homeState: string | null;
  /** As described on the intake form, so it can be out of date. */
  status: string;
  school: string;
  degree: string;
  gpa: Recorded<number>[];
  /** Year and month, such as "2027-05". */
  graduation: Recorded<string>[];
  mcatScores: Recorded<number>[];
  mcatTestDay: Day | null;
}

export interface Activity {
  /** As the student typed it. Usually a number, sometimes "about 200 hrs??". */
  hours: string;
  detail: string;
}

export interface Experience {
  clinical: Activity | null;
  research: Activity | null;
  volunteering: Activity | null;
  leadership: string | null;
  awards: string | null;
  employment: string | null;
}

export interface Goals {
  degree: TargetDegree;
  reapplicant: boolean;
  /** The year the student applies. They start medical school the year after. */
  cycle: number;
  specialties: string[];
  targets: string[];
}

/** The student's own words from the intake form. */
export interface Answers {
  goal: string | null;
  values: string | null;
  helpWanted: string | null;
}

/** Something the student owes the counselor. */
export interface Task {
  /** Unique across all students. */
  id: string;
  title: string;
  dueDay: Day;
  done: boolean;
}

/** A date set by someone else, such as a school or the MCAT. */
export interface Deadline {
  /** Unique across all students. */
  id: string;
  title: string;
  day: Day;
  done: boolean;
}

export interface Interview {
  school: string;
  day: Day;
}

/** An upcoming session with the counselor. */
export interface Session {
  day: Day;
  /** 24-hour time, such as "16:00". */
  time: string;
  topic: string;
}

/** Sessions and check-ins count as contact with the student. Notes do not. */
export interface LogEntry {
  day: Day;
  kind: "session" | "check-in" | "note";
  text: string;
}

/** "review" means the counselor has a draft to read. */
export type EssayStatus = "drafting" | "review" | "final";

export interface Essay {
  id: string;
  title: string;
  /** Most characters the application accepts, spaces included. */
  limit: number;
  status: EssayStatus;
  text: string;
  /** What the counselor wants changed. */
  feedback: string;
}

/** One entry in the Work and Activities section of the application. */
export interface WorkActivity {
  id: string;
  type: string;
  name: string;
  organization: string;
  /** Null until the counselor or student gives a number. */
  hours: number | null;
  description: string;
  isMeaningful: boolean;
  /** Only for the most meaningful ones, which get extra space. */
  whyMeaningful: string;
}

export interface Student {
  id: string;
  name: string;
  pronouns: string;
  stage: Stage;
  /** When the student filled in the intake form. */
  intakeDay: Day;
  profile: Profile;
  experience: Experience;
  goals: Goals;
  answers: Answers;
  tasks: Task[];
  deadlines: Deadline[];
  interviews: Interview[];
  sessions: Session[];
  log: LogEntry[];
  essays: Essay[];
  activities: WorkActivity[];
}

/** A student as the server returns it. The version goes up with every change. */
export interface SavedStudent extends Student {
  version: number;
}

/** The counselor using the app. Guests have no email. */
export interface Account {
  name: string;
  email: string | null;
}

/** The basics a counselor fills in when adding a student, and can edit later. */
export interface StudentDetails {
  name: string;
  pronouns: string;
  stage: Stage;
  degree: TargetDegree;
  cycle: number;
  reapplicant: boolean;
  status: string;
  school: string;
  major: string;
  homeState: string | null;
}
