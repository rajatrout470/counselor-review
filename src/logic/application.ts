import type { Essay, Student, TargetDegree, WorkActivity } from "@/data/types";
import type { DataIssue } from "./dataChecks";

/** What the application service accepts. Lengths are characters, spaces included. */
export interface Rules {
  service: "AMCAS" | "AACOMAS";
  maxActivities: number;
  descriptionLimit: number;
  /** How many activities can be marked most meaningful. None on AACOMAS. */
  maxMeaningful: number;
  meaningfulLimit: number;
  essays: { title: string; limit: number }[];
}

const PERSONAL_STATEMENT = { title: "Personal statement", limit: 5300 };

const AMCAS: Rules = {
  service: "AMCAS",
  maxActivities: 15,
  descriptionLimit: 700,
  maxMeaningful: 3,
  meaningfulLimit: 1325,
  essays: [PERSONAL_STATEMENT],
};

const RULES: Record<TargetDegree, Rules> = {
  MD: AMCAS,
  "MD/PhD": {
    ...AMCAS,
    essays: [PERSONAL_STATEMENT, { title: "MD/PhD essay", limit: 3000 }, { title: "Significant research essay", limit: 10000 }],
  },
  // AACOMAS may accept longer descriptions in some cycles. 600 always fits.
  DO: { service: "AACOMAS", maxActivities: Infinity, descriptionLimit: 600, maxMeaningful: 0, meaningfulLimit: 0, essays: [PERSONAL_STATEMENT] },
};

export function getRules(student: Student): Rules {
  return RULES[student.goals.degree];
}

/** The experience types AMCAS offers. */
export const ACTIVITY_TYPES = [
  "Artistic endeavors",
  "Community health advocacy",
  "Community service, medical",
  "Community service, not medical",
  "Conferences attended",
  "Extracurricular activities",
  "Hobbies",
  "Honors, awards and recognitions",
  "Intercollegiate athletics",
  "Leadership",
  "Military service",
  "Paid employment, medical",
  "Paid employment, not medical",
  "Physician shadowing",
  "Presentations and posters",
  "Publications",
  "Research",
  "Teaching and tutoring",
  "Other",
];

export const ESSAY_STATUS_LABELS: Record<Essay["status"], string> = {
  drafting: "Drafting",
  review: "Ready for your review",
  final: "Final",
};

const number = (value: number) => value.toLocaleString("en-US");

function over(text: string, limit: number): string | null {
  const extra = text.length - limit;
  return extra > 0 ? `${number(extra)} ${extra === 1 ? "character" : "characters"} over the limit` : null;
}

/** What stops an essay from being submitted. */
export function checkEssay(essay: Essay): string | null {
  return over(essay.text, essay.limit);
}

/** What still needs work before this activity can be submitted. */
export function checkActivity(activity: WorkActivity, rules: Rules): string[] {
  const problems: string[] = [];
  if (!activity.description) problems.push("No description yet");
  const long = over(activity.description, rules.descriptionLimit);
  if (long) problems.push(`Description is ${long}`);
  if (activity.hours === null) problems.push("Hours missing");
  if (activity.isMeaningful && rules.maxMeaningful > 0) {
    if (!activity.whyMeaningful) problems.push("Say why it was most meaningful");
    const longWhy = over(activity.whyMeaningful, rules.meaningfulLimit);
    if (longWhy) problems.push(`"Why it mattered" is ${longWhy}`);
  }
  return problems;
}

export interface CheckItem {
  key: string;
  title: string;
  detail: string;
  isDone: boolean;
  /** What to ask the student for, if they can fix it. */
  request?: string;
  /** What the counselor can do about it instead. */
  next?: "read" | "record";
}

function checkRequiredEssay({ title }: { title: string }, essays: Essay[]): CheckItem {
  const essay = essays.find((e) => e.title === title);
  const item = { key: title, title, isDone: false };
  if (!essay || !essay.text) return { ...item, detail: "Not started", request: `${title} draft` };
  const problem = checkEssay(essay);
  if (problem) return { ...item, detail: problem, request: `${title}, shorter draft` };
  if (essay.status === "review") return { ...item, detail: "A draft is waiting for you to read", next: "read" };
  if (essay.status === "drafting") return { ...item, detail: "Still being drafted", request: `${title}, next draft` };
  return { ...item, detail: `Final, ${number(essay.text.length)} characters`, isDone: true };
}

/** Everything an application needs before it can go in, in the order to work on it. */
export function checkApplication(student: Student, issues: DataIssue[]): CheckItem[] {
  const rules = getRules(student);
  const { essays, activities } = student;
  const items = rules.essays.map((required) => checkRequiredEssay(required, essays));

  const unfinished = activities.filter((a) => checkActivity(a, rules).length > 0).length;
  const excess = activities.length - rules.maxActivities;
  const list = { key: "activities", title: "Activities list" };
  if (activities.length === 0) items.push({ ...list, detail: "Nothing listed", isDone: false, request: "Activities list" });
  else if (excess > 0) items.push({ ...list, detail: `${excess} more than the ${rules.maxActivities} allowed`, isDone: false, request: `Cut activities to ${rules.maxActivities}` });
  else if (unfinished > 0) items.push({ ...list, detail: `${unfinished} of ${activities.length} need work`, isDone: false, request: "Finish activity descriptions" });
  else items.push({ ...list, detail: `${activities.length} ready`, isDone: true });

  if (rules.maxMeaningful > 0) {
    const chosen = activities.filter((a) => a.isMeaningful).length;
    const isDone = chosen > 0 && chosen <= rules.maxMeaningful;
    const detail = chosen > rules.maxMeaningful
      ? `${chosen} marked, and only ${rules.maxMeaningful} are allowed`
      : `${chosen} of ${rules.maxMeaningful} chosen`;
    items.push({ key: "meaningful", title: "Most meaningful activities", detail, isDone, ...(!isDone && { request: "Choose most meaningful activities" }) });
  }

  const academic = issues.filter((i) => ["mcat", "gpa", "graduation"].includes(i.field));
  items.push({
    key: "academic",
    title: "GPA, MCAT and graduation date",
    detail: academic.length > 0 ? academic.map((i) => i.title).join(". ") : student.profile.mcatScores.length === 0 ? "Waiting for an MCAT score" : "On file",
    ...(academic.length > 0 && { next: "record" as const }),
    isDone: academic.length === 0 && student.profile.mcatScores.length > 0,
  });
  return items;
}

/** A first activities list from the intake form, so nobody starts with a blank page. */
export function activitiesFromRecord(student: Student, newId: () => string): WorkActivity[] {
  const { clinical, research, volunteering, leadership, awards, employment } = student.experience;
  const entry = (type: string, name: string, hours: string | null = null): WorkActivity => ({
    id: newId(), type, name, organization: "", description: "", isMeaningful: false, whyMeaningful: "",
    hours: hours !== null && /^\d+$/.test(hours) ? Number(hours) : null,
  });
  const isPaidClinical = clinical !== null && !!employment?.toLowerCase().startsWith(clinical.detail.toLowerCase());
  const clinicalType = isPaidClinical
    ? "Paid employment, medical"
    : clinical && /^shadowing/i.test(clinical.detail) ? "Physician shadowing" : "Community service, medical";
  return [
    clinical && entry(clinicalType, clinical.detail, clinical.hours),
    research && entry("Research", research.detail, research.hours),
    volunteering && entry("Community service, not medical", volunteering.detail, volunteering.hours),
    leadership && entry("Leadership", leadership),
    awards && entry("Honors, awards and recognitions", awards),
    // Whether the job was medical isn't on the form, so the counselor picks.
    employment && !isPaidClinical && entry("Paid employment, not medical", employment),
  ].filter((item) => typeof item === "object" && item !== null);
}
