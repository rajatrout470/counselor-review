import type { NextRequest } from "next/server";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { SavedStudent } from "@/data/types";

vi.mock("next/server", () => ({ connection: async () => {} }));

const studentsRoute = await import("@/app/api/students/route");
const studentRoute = await import("@/app/api/students/[id]/route");
const undoRoute = await import("@/app/api/students/[id]/undo/route");
const recordRoute = await import("@/app/api/students/[id]/record/route");
const sessionsRoute = await import("@/app/api/students/[id]/sessions/route");
const tasksRoute = await import("@/app/api/students/[id]/tasks/route");
const taskRoute = await import("@/app/api/students/[id]/tasks/[itemId]/route");
const essaysRoute = await import("@/app/api/students/[id]/essays/route");
const essayRoute = await import("@/app/api/students/[id]/essays/[itemId]/route");
const activitiesRoute = await import("@/app/api/students/[id]/activities/route");
const activityRoute = await import("@/app/api/students/[id]/activities/[itemId]/route");
const fromRecordRoute = await import("@/app/api/students/[id]/activities/from-record/route");
const reviewsRoute = await import("@/app/api/reviews/route");
const resetRoute = await import("@/app/api/reset/route");
const signupRoute = await import("@/app/api/signup/route");
const loginRoute = await import("@/app/api/login/route");
const guestRoute = await import("@/app/api/guest/route");
const logoutRoute = await import("@/app/api/logout/route");
const meRoute = await import("@/app/api/me/route");
const { setDb } = await import("./db");

const FRIDAY = "2026-12-25";
const DETAILS = {
  name: "Zoë Park", pronouns: "", stage: "essays", degree: "MD", cycle: 2027,
  reapplicant: false, status: "Senior", school: "", major: "", homeState: "",
};

/** The session cookie sent with each call. */
let cookie = "";

type Handler = (request: NextRequest, context: never) => Promise<Response>;

async function call(handler: Handler, params: object = {}, body?: unknown, today = FRIDAY) {
  const url = `http://test/?today=${today}`;
  const request = new Request(url, body === undefined ? {} : { method: "POST", body: JSON.stringify(body) });
  const response = await handler(
    Object.assign(request, { nextUrl: new URL(url), cookies: { get: () => (cookie ? { value: cookie } : undefined) } }) as unknown as NextRequest,
    { params: Promise.resolve(params) } as never,
  );
  const setCookie = response.headers.get("set-cookie");
  if (setCookie !== null) cookie = setCookie.split(";")[0].split("=")[1];
  return { status: response.status, setCookie, data: await response.json() };
}

const maya = { id: "maya-okafor" };

const PRIYA = { name: "Priya Nair", email: "priya@example.com", password: "correct horse" };
const SAM = { name: "Sam Lee", email: "sam@example.com", password: "battery staple" };
let priyaCookie = "";

/** Postgres running inside the test, so no server is needed. */
const db = new PGlite();

beforeAll(async () => {
  const schema = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
  await db.exec(schema);
  await db.exec(schema); // Running it again must be safe.
  setDb(db);
  await call(signupRoute.POST, {}, PRIYA);
  priyaCookie = cookie;
});

describe("student API", () => {
  beforeEach(async () => {
    cookie = priyaCookie;
    await call(resetRoute.POST);
  });

  it("starts with the demo students", async () => {
    const { status, data } = await call(studentsRoute.GET);
    expect(status).toBe(200);
    expect(data).toHaveLength(35);
  });

  it("asks for the date when it is missing or not real", async () => {
    expect((await call(studentsRoute.GET, {}, undefined, "")).status).toBe(400);
    expect((await call(studentsRoute.GET, {}, undefined, "2026-02-31")).status).toBe(400);
  });

  it("saves a session and moves it closer as days pass", async () => {
    const booked = await call(sessionsRoute.POST, maya, { day: 5, time: "15:00", topic: "Essay plan" });
    expect(booked.status).toBe(201);
    const later = await call(studentRoute.GET, maya, undefined, "2026-12-27");
    const session = (later.data as SavedStudent).sessions.find((s) => s.topic === "Essay plan");
    expect(session?.day).toBe(3);
  });

  it("rejects bad input and saves nothing", async () => {
    const before = (await call(studentRoute.GET, maya)).data;
    const bad = [
      await call(sessionsRoute.POST, maya, { day: -1, time: "15:00", topic: "Late" }),
      await call(sessionsRoute.POST, maya, { day: 1, time: "25:00", topic: "Late" }),
      await call(sessionsRoute.POST, maya, { day: 1, time: "15:00", topic: "  " }),
      await call(recordRoute.PATCH, maya, { field: "mcat", value: "900" }),
      await call(recordRoute.PATCH, maya, { field: "name", value: "x" }),
      await call(studentRoute.PUT, maya, { ...DETAILS, stage: "retired" }),
      await call(studentRoute.PUT, maya, "not an object"),
    ];
    expect(bad.map((r) => r.status)).toEqual([400, 400, 400, 400, 400, 400, 400]);
    expect((await call(studentRoute.GET, maya)).data).toEqual(before);
  });

  it("adds a task, marks it done and undoes that", async () => {
    const added = (await call(tasksRoute.POST, maya, { title: "Send CV", day: 4 })).data as SavedStudent;
    const task = added.tasks.at(-1)!;
    const params = { ...maya, itemId: task.id };
    const done = (await call(taskRoute.PATCH, params, { done: true })).data as SavedStudent;
    expect(done.tasks.at(-1)?.done).toBe(true);
    const undone = (await call(undoRoute.POST, maya, { version: done.version })).data as SavedStudent;
    expect(undone.tasks).toEqual(added.tasks);
  });

  it("refuses to undo once the student has changed again", async () => {
    const first = (await call(tasksRoute.POST, maya, { title: "One", day: 1 })).data as SavedStudent;
    await call(tasksRoute.POST, maya, { title: "Two", day: 1 });
    expect((await call(undoRoute.POST, maya, { version: first.version })).status).toBe(409);
  });

  it("keeps every change when several arrive at once", async () => {
    const titles = ["A", "B", "C", "D", "E"];
    await Promise.all(titles.map((title) => call(tasksRoute.POST, maya, { title, day: 1 })));
    const { tasks } = (await call(studentRoute.GET, maya)).data as SavedStudent;
    expect(tasks.map((t) => t.title)).toEqual(expect.arrayContaining(titles));
  });

  it("returns 404 for an unknown student or task", async () => {
    expect((await call(studentRoute.GET, { id: "nobody" })).status).toBe(404);
    expect((await call(taskRoute.PATCH, { ...maya, itemId: "nope" }, { done: true })).status).toBe(404);
  });

  it("adds, edits, deletes and restores an essay", async () => {
    const draft = { title: "Personal statement", limit: 5300, status: "review", text: "x".repeat(6000), feedback: "" };
    const added = await call(essaysRoute.POST, maya, draft);
    expect(added).toMatchObject({ status: 201, data: { essays: [draft] } }); // Too long is fine while drafting.
    const params = { ...maya, itemId: (added.data as SavedStudent).essays[0].id };
    const edited = await call(essayRoute.PUT, params, { ...draft, status: "final", feedback: "Good" });
    expect(edited.data.essays).toMatchObject([{ id: params.itemId, status: "final", feedback: "Good" }]);
    const removed = await call(essayRoute.DELETE, params);
    expect(removed.data.essays).toEqual([]);
    const restored = await call(undoRoute.POST, maya, { version: removed.data.version });
    expect(restored.data.essays).toEqual(edited.data.essays);

    const bad = [
      await call(essaysRoute.POST, maya, { ...draft, title: "" }),
      await call(essaysRoute.POST, maya, { ...draft, status: "perfect" }),
      await call(essaysRoute.POST, maya, { ...draft, limit: 0 }),
      await call(essaysRoute.POST, maya, { ...draft, text: "x".repeat(30_001) }),
    ];
    expect(bad.map((r) => r.status)).toEqual([400, 400, 400, 400]);
    expect((await call(essayRoute.PUT, { ...maya, itemId: "nope" }, draft)).status).toBe(404);
  });

  it("starts an activities list from the record once, then edits it", async () => {
    const started = await call(fromRecordRoute.POST, maya, {});
    expect(started.status).toBe(201);
    const [first, ...rest] = (started.data as SavedStudent).activities;
    expect((await call(fromRecordRoute.POST, maya, {})).status).toBe(409);
    const params = { ...maya, itemId: first.id };
    const edited = await call(activityRoute.PUT, params, { ...first, hours: null, description: "Text" });
    expect(edited.data.activities).toEqual([{ ...first, hours: null, description: "Text" }, ...rest]);
    expect((await call(activityRoute.DELETE, params)).data.activities).toEqual(rest);
    expect((await call(activitiesRoute.POST, maya, { ...first, type: "Napping" })).status).toBe(400);
  });

  it("reads records saved before there were essays", async () => {
    await db.query("UPDATE students SET record = record - 'essays' - 'activities' WHERE id = 'owen-brandt'");
    expect((await call(studentRoute.GET, { id: "owen-brandt" })).data).toMatchObject({ essays: [], activities: [] });
  });

  it("adds, edits and deletes a student", async () => {
    const created = await call(studentsRoute.POST, {}, { ...DETAILS, gpa: "3.7", graduation: "" });
    expect(created.status).toBe(201);
    expect(created.data).toMatchObject({ id: "zoe-park", version: 1, profile: { gpa: [{ value: 3.7 }], graduation: [] } });
    expect((await call(studentsRoute.POST, {}, DETAILS)).data.id).toBe("zoe-park-2");

    const params = { id: "zoe-park" };
    const edited = await call(studentRoute.PUT, params, { ...DETAILS, stage: "submitted" });
    expect(edited.data).toMatchObject({ stage: "submitted", profile: { gpa: [{ value: 3.7 }] } });

    await call(reviewsRoute.PATCH, {}, { studentIds: ["zoe-park"], reviewed: true });
    expect((await call(studentRoute.DELETE, params)).status).toBe(200);
    expect((await call(studentRoute.GET, params)).status).toBe(404);
    expect((await call(reviewsRoute.GET)).data).toEqual([]);
  });

  it("keeps reviews for the week and starts again on Monday", async () => {
    await call(reviewsRoute.PATCH, {}, { studentIds: [maya.id, "nobody"], reviewed: true });
    expect((await call(reviewsRoute.GET, {}, undefined, "2026-12-27")).data).toEqual([maya.id]);
    expect((await call(reviewsRoute.GET, {}, undefined, "2026-12-28")).data).toEqual([]);
    await call(reviewsRoute.PATCH, {}, { studentIds: [maya.id], reviewed: false });
    expect((await call(reviewsRoute.GET)).data).toEqual([]);
  });
});

describe("accounts", () => {
  beforeEach(() => {
    cookie = "";
  });

  it("turns away anyone who isn't signed in", async () => {
    for (const token of ["", "made-up"]) {
      cookie = token;
      const answers = [
        await call(meRoute.GET),
        await call(studentsRoute.GET),
        await call(studentsRoute.POST, {}, DETAILS),
        await call(studentRoute.GET, maya),
        await call(studentRoute.PUT, maya, DETAILS),
        await call(studentRoute.DELETE, maya),
        await call(tasksRoute.POST, maya, { title: "One", day: 1 }),
        await call(reviewsRoute.GET),
        await call(resetRoute.POST),
      ];
      expect(new Set(answers.map((a) => a.status))).toEqual(new Set([401]));
    }
  });

  it("lets a visitor in without signing in, with students of their own", async () => {
    const guest = await call(guestRoute.POST);
    expect(guest).toMatchObject({ status: 201, data: { name: "Guest", email: null } });
    const first = cookie;
    await call(studentRoute.DELETE, maya);
    expect((await call(guestRoute.POST)).setCookie).toBeNull(); // Still the same guest.
    expect((await call(studentsRoute.GET)).data).toHaveLength(34);

    cookie = "";
    await call(guestRoute.POST);
    expect((await call(studentsRoute.GET)).data).toHaveLength(35);
    cookie = first;
    expect((await call(studentsRoute.GET)).data).toHaveLength(34);
  });

  it("asks for a sign-in, not a demo, when a session has ended", async () => {
    cookie = "made-up";
    expect((await call(guestRoute.POST)).status).toBe(401);
    expect(cookie).toBe(""); // Cleared, so the demo opens next time.
    expect((await call(guestRoute.POST)).status).toBe(201);
  });

  it("keeps a guest's changes when they create an account", async () => {
    await call(guestRoute.POST);
    const guestCookie = cookie;
    const edited = (await call(tasksRoute.POST, maya, { title: "Keep me", day: 2 })).data as SavedStudent;
    await call(reviewsRoute.PATCH, {}, { studentIds: [maya.id], reviewed: true });
    expect((await call(signupRoute.POST, {}, PRIYA)).status).toBe(409);
    expect((await call(signupRoute.POST, {}, { name: "Ana", email: "ana@example.com", password: "long enough" })).status).toBe(201);
    expect((await call(meRoute.GET)).data).toEqual({ name: "Ana", email: "ana@example.com" });
    expect((await call(studentRoute.GET, maya)).data).toEqual(edited);
    expect((await call(reviewsRoute.GET)).data).toEqual([maya.id]);
    expect((await call(undoRoute.POST, maya, { version: edited.version })).status).toBe(200);
    cookie = guestCookie;
    expect((await call(meRoute.GET)).status).toBe(401);
  });

  it("keeps each counselor's students apart", async () => {
    await call(signupRoute.POST, {}, SAM);
    expect((await call(meRoute.GET)).data).toEqual({ name: SAM.name, email: SAM.email });
    await call(studentRoute.DELETE, maya);
    await call(reviewsRoute.PATCH, {}, { studentIds: ["owen-brandt"], reviewed: true });
    expect((await call(studentsRoute.GET)).data).toHaveLength(34);

    cookie = priyaCookie;
    expect((await call(studentRoute.GET, maya)).status).toBe(200);
    expect((await call(reviewsRoute.GET)).data).toEqual([]);
  });

  it("signs in with the right password only, and signs out for good", async () => {
    expect((await call(loginRoute.POST, {}, { ...PRIYA, password: "wrong" })).status).toBe(401);
    expect((await call(loginRoute.POST, {}, { ...PRIYA, email: "nobody@example.com" })).status).toBe(401);
    const signedIn = await call(loginRoute.POST, {}, { ...PRIYA, email: " Priya@Example.com " });
    expect(signedIn.status).toBe(200);
    expect(signedIn.setCookie).toMatch(/HttpOnly; SameSite=Lax/);

    const oldCookie = cookie;
    await call(logoutRoute.POST, {}, {});
    cookie = oldCookie;
    expect((await call(meRoute.GET)).status).toBe(401);
  });

  it("checks sign-up details", async () => {
    expect((await call(signupRoute.POST, {}, PRIYA)).status).toBe(409);
    expect((await call(signupRoute.POST, {}, { ...SAM, email: "sam" })).status).toBe(400);
    expect((await call(signupRoute.POST, {}, { ...SAM, email: "new@example.com", password: "short" })).status).toBe(400);
  });

  it("locks an email after ten wrong passwords", async () => {
    const guess = { email: "guess@example.com", password: "x" };
    const answers = await Promise.all(Array.from({ length: 11 }, () => call(loginRoute.POST, {}, guess)));
    expect(answers.filter((a) => a.status === 401)).toHaveLength(10);
    expect(answers.filter((a) => a.status === 429)).toHaveLength(1);

    const later = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 16 * 60 * 1000);
    expect((await call(loginRoute.POST, {}, guess)).status).toBe(401);
    later.mockRestore();
  });

  it("stops an expired session", async () => {
    await call(loginRoute.POST, {}, PRIYA);
    expect((await call(meRoute.GET)).status).toBe(200);
    const later = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 31 * 24 * 60 * 60 * 1000);
    expect((await call(meRoute.GET)).status).toBe(401);
    later.mockRestore();
  });

  it("never stores a password or session token as it is", async () => {
    const tables = [await db.query("SELECT * FROM users"), await db.query("SELECT * FROM sessions")];
    const rows = JSON.stringify(tables.map((t) => t.rows));
    expect(rows).not.toContain(PRIYA.password);
    expect(rows).not.toContain(priyaCookie);
  });

  it("clears away demos nobody can return to, and never an account", async () => {
    const count = async () => (await db.query<{ email: string | null }>("SELECT email FROM users")).rows;
    const accounts = (await count()).filter((u) => u.email).length;
    await call(guestRoute.POST);
    await call(loginRoute.POST, {}, PRIYA); // Leaves the demo.
    const later = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 31 * 24 * 60 * 60 * 1000);
    cookie = "";
    await call(guestRoute.POST);
    later.mockRestore();
    const left = await count();
    expect(left.filter((u) => u.email)).toHaveLength(accounts);
    expect(left.filter((u) => !u.email)).toHaveLength(1);
  });
});
