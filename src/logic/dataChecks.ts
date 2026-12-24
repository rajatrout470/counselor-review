import type { Recorded, Student } from "@/data/types";

export type IssueField =
  | "gpa"
  | "graduation"
  | "mcat"
  | "status"
  | "clinical"
  | "research"
  | "volunteering";

export interface DataIssue {
  field: IssueField;
  kind: "missing" | "conflict" | "outdated" | "unclear";
  title: string;
  /** For conflicts: every value on file, so the counselor can choose. */
  options: Recorded<string | number>[];
}

/** MCAT scores come back about a month after the test. */
const DAYS_UNTIL_SCORE = 35;

function hasConflict(values: Recorded<string | number>[]): boolean {
  return new Set(values.map((v) => v.value)).size > 1;
}

function hasGraduated(student: Student, today: Date): boolean {
  const { graduation } = student.profile;
  if (graduation.length === 0) return false;
  const thisMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  return graduation.every((g) => g.value < thisMonth);
}

/** Only a problem once a score should exist: not while they are still studying. */
function isMissingMcat(student: Student): boolean {
  const { mcatScores, mcatTestDay } = student.profile;
  if (mcatScores.length > 0) return false;
  const scoreIsDue = mcatTestDay !== null && mcatTestDay < -DAYS_UNTIL_SCORE;
  return scoreIsDue || student.stage !== "mcat-prep";
}

/** Finds what is missing, disagrees, is out of date or can't be read. */
export function findDataIssues(student: Student, today: Date): DataIssue[] {
  const { profile, experience } = student;
  const issues: DataIssue[] = [];

  if (hasConflict(profile.mcatScores)) {
    issues.push({ field: "mcat", kind: "conflict", title: "Two MCAT scores on file", options: profile.mcatScores });
  }
  if (isMissingMcat(student)) {
    issues.push({ field: "mcat", kind: "missing", title: "No MCAT score on file", options: [] });
  }
  if (profile.gpa.length === 0) {
    issues.push({ field: "gpa", kind: "missing", title: "No GPA on file", options: [] });
  }
  if (hasConflict(profile.gpa)) {
    issues.push({ field: "gpa", kind: "conflict", title: "Two GPAs on file", options: profile.gpa });
  }
  if (profile.graduation.length === 0) {
    issues.push({ field: "graduation", kind: "missing", title: "No graduation date on file", options: [] });
  }
  if (hasConflict(profile.graduation)) {
    issues.push({ field: "graduation", kind: "conflict", title: "Two graduation dates on file", options: profile.graduation });
  }
  if (/^(freshman|sophomore|junior|senior)$/i.test(profile.status) && hasGraduated(student, today)) {
    issues.push({ field: "status", kind: "outdated", title: `Listed as a ${profile.status.toLowerCase()}, but has graduated`, options: [] });
  }
  for (const field of ["clinical", "research", "volunteering"] as const) {
    const activity = experience[field];
    if (activity && !/^\d+$/.test(activity.hours)) {
      issues.push({ field, kind: "unclear", title: `Unclear ${field} hours: "${activity.hours}"`, options: [] });
    }
  }

  return issues;
}
