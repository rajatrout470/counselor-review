import type { Day, Essay, LogEntry, Session, StudentDetails, WorkActivity } from "@/data/types";
import type { IssueField } from "@/logic/dataChecks";

/** The pages for signing in and creating an account. */
export function isAuthPage(pathname: string): boolean {
  return pathname === "/login" || pathname === "/signup";
}

/** The server doesn't know this visitor, or their session has ended. */
export class SignedOutError extends Error {}

export function goToLogin() {
  const { pathname, search } = window.location;
  // A full page load, so nothing of this caseload stays in memory.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/login?next=${encodeURIComponent(pathname + search)}`);
}

/** Calls the server. Errors carry a message that can be shown as it is. */
export async function callApi<T>(method: string, path: string, today: string | null, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(today === null ? `/api${path}` : `/api${path}?today=${today}`, {
      method,
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const message = data?.error ?? "Something went wrong on the server. Try again.";
    throw response.status === 401 ? new SignedOutError(message) : new Error(message);
  }
  return data as T;
}

/** One change to a student: the route under /api/students/[id] and what to send. */
export interface Change {
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
}

function putItem(list: string, body: unknown, id?: string): Change {
  return id ? { method: "PUT", path: `/${list}/${id}`, body } : { method: "POST", path: `/${list}`, body };
}

export const changes = {
  details: (details: StudentDetails): Change => ({ method: "PUT", path: "", body: details }),
  field: (field: IssueField, value: string): Change => ({ method: "PATCH", path: "/record", body: { field, value } }),
  session: (session: Session): Change => ({ method: "POST", path: "/sessions", body: session }),
  log: (kind: Exclude<LogEntry["kind"], "session">, text: string): Change => ({ method: "POST", path: "/log", body: { kind, text } }),
  interview: (school: string, day: Day): Change => ({ method: "POST", path: "/interviews", body: { school, day } }),
  task: (title: string, day: Day): Change => ({ method: "POST", path: "/tasks", body: { title, day } }),
  taskDone: (id: string, done: boolean): Change => ({ method: "PATCH", path: `/tasks/${id}`, body: { done } }),
  deadline: (title: string, day: Day): Change => ({ method: "POST", path: "/deadlines", body: { title, day } }),
  deadlineDone: (id: string, done: boolean): Change => ({ method: "PATCH", path: `/deadlines/${id}`, body: { done } }),
  /** Without an ID, adds a new one. */
  essay: (essay: Omit<Essay, "id">, id?: string): Change => putItem("essays", essay, id),
  removeEssay: (id: string): Change => ({ method: "DELETE", path: `/essays/${id}` }),
  activity: (activity: Omit<WorkActivity, "id">, id?: string): Change => putItem("activities", activity, id),
  removeActivity: (id: string): Change => ({ method: "DELETE", path: `/activities/${id}` }),
  activitiesFromRecord: (): Change => ({ method: "POST", path: "/activities/from-record" }),
};

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}
