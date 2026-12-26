import type { Account, SavedStudent, StudentDetails } from "@/data/types";
import { callApi, errorMessage, goToLogin, SignedOutError, type Change } from "./api";
import { showToast } from "./toast";

// One copy of the server's data, shared by every screen and kept while the
// counselor moves between them.

export interface CaseloadState {
  status: "loading" | "ready" | "error";
  error: string;
  /** Null until the first load finishes. */
  account: Account | null;
  /** The date the students' relative days count from. */
  today: string;
  students: SavedStudent[];
  reviewed: ReadonlySet<string>;
}

let state: CaseloadState = { status: "loading", error: "", account: null, today: "", students: [], reviewed: new Set() };
/** Goes up when a write starts and ends, so an older read can't replace it. */
let writes = 0;
const listeners = new Set<() => void>();

function update(patch: Partial<CaseloadState>) {
  state = { ...state, ...patch };
  listeners.forEach((notify) => notify());
}

export const getState = () => state;

export function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

let newGuest: Promise<unknown> | null = null;

function readAll(today: string) {
  return Promise.all([
    callApi<Account>("GET", "/me", null),
    callApi<SavedStudent[]>("GET", "/students", today),
    callApi<string[]>("GET", "/reviews", today),
  ]);
}

/** Opens the demo for a first-time visitor. Throws SignedOutError if a session has ended. */
async function readAsVisitor(today: string) {
  try {
    return await readAll(today);
  } catch (error) {
    if (!(error instanceof SignedOutError) || state.account) throw error;
    // Shared, so two loads at once don't start two demos.
    newGuest ??= callApi("POST", "/guest", null).finally(() => (newGuest = null));
    await newGuest;
    return readAll(today);
  }
}

/** Reads everything. Data already on screen stays there while this runs. */
export async function load(today: string) {
  const hasData = state.status === "ready" && state.today === today;
  if (!hasData) update({ status: "loading", today });
  const writesBefore = writes;
  try {
    const [account, students, reviewed] = await readAsVisitor(today);
    const isStale = state.today !== today || (hasData && writes !== writesBefore);
    if (!isStale) update({ status: "ready", account, students, reviewed: new Set(reviewed) });
  } catch (error) {
    if (error instanceof SignedOutError) return goToLogin();
    if (state.today !== today) return;
    // Another load may have finished meanwhile. Keep what it found.
    if (state.status === "ready") showToast({ message: errorMessage(error), isError: true });
    else update({ status: "error", error: errorMessage(error) });
  }
}

async function write<T>(method: string, path: string, body?: unknown): Promise<T> {
  writes++;
  try {
    return await callApi<T>(method, path, state.today, body);
  } catch (error) {
    if (error instanceof SignedOutError) goToLogin();
    throw error;
  } finally {
    writes++;
  }
}

function replaceStudent(saved: SavedStudent): SavedStudent {
  update({
    // Answers can arrive out of order, so never go back to an older version.
    students: state.students.map((s) => (s.id === saved.id && s.version < saved.version ? saved : s)),
  });
  return saved;
}

export async function changeStudent(id: string, { method, path, body }: Change): Promise<SavedStudent> {
  return replaceStudent(await write(method, `/students/${id}${path}`, body));
}

/** Takes back the change that produced this copy of the student. */
export async function undoChange({ id, version }: SavedStudent): Promise<SavedStudent> {
  return replaceStudent(await write("POST", `/students/${id}/undo`, { version }));
}

export async function addStudent(
  details: StudentDetails & { gpa: string; graduation: string },
): Promise<SavedStudent> {
  const student = await write<SavedStudent>("POST", "/students", details);
  update({ students: [...state.students, student] });
  return student;
}

export async function removeStudent(id: string) {
  await write("DELETE", `/students/${id}`);
  update({
    students: state.students.filter((s) => s.id !== id),
    reviewed: new Set([...state.reviewed].filter((other) => other !== id)),
  });
}

export async function resetDemo() {
  await write("POST", "/reset");
  await load(state.today);
}

function markLocally(ids: string[], isReviewed: boolean) {
  const reviewed = new Set(state.reviewed);
  ids.forEach((id) => (isReviewed ? reviewed.add(id) : reviewed.delete(id)));
  update({ reviewed });
}

// Sent one at a time, so quick clicks on one checkbox arrive in order.
let reviewQueue: Promise<unknown> = Promise.resolve();

/** Shows the tick straight away and takes it back if the server can't save it. */
export function setReviewed(ids: string[], isReviewed: boolean) {
  const changed = ids.filter((id) => state.reviewed.has(id) !== isReviewed);
  if (changed.length === 0) return;
  markLocally(changed, isReviewed);
  reviewQueue = reviewQueue
    .then(() => write("PATCH", "/reviews", { studentIds: changed, reviewed: isReviewed }))
    .catch((error) => {
      markLocally(changed, !isReviewed);
      showToast({ message: `Review not saved. ${errorMessage(error)}`, isError: true });
    });
}
