import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import type { Student } from "@/data/types";
import { avoidWeekends, toDate } from "./dates";
import { asksForSession, getPriority } from "./priority";

const today = new Date(2026, 11, 24);

function find(id: string): Student {
  return students.find((s) => s.id === id)!;
}

/** Aisha is on track with nothing to flag, so each test adds one thing. */
const calm = find("aisha-karim");

describe("getPriority", () => {
  it("scores nothing for a student who is on track", () => {
    expect(getPriority(calm, today)).toEqual({ score: 0, group: "track", reasons: [] });
  });

  it("puts an unprepared interview above weeks of late work", () => {
    expect(getPriority(find("maya-okafor"), today).score).toBe(70);
    expect(getPriority(find("daniel-whitfield"), today).score).toBe(57);
  });

  it("clears the interview reason once prep is booked before it", () => {
    const maya = find("maya-okafor");
    const booked = { ...maya, sessions: [{ day: 2, time: "15:00", topic: "Interview prep" }] };
    expect(getPriority(booked, today).group).toBe("track");
  });

  it("ignores prep booked after the interview", () => {
    const maya = find("maya-okafor");
    const tooLate = { ...maya, sessions: [{ day: 5, time: "15:00", topic: "Interview prep" }] };
    expect(getPriority(tooLate, today).group).toBe("now");
  });

  it("ignores prep on the day of the interview", () => {
    const maya = find("maya-okafor");
    const sameDay = { ...maya, sessions: [{ day: 3, time: "15:00", topic: "Interview prep" }] };
    expect(getPriority(sameDay, today).group).toBe("now");
  });

  it("remembers prep that already happened", () => {
    const maya = find("maya-okafor");
    const prepared = { ...maya, sessions: [{ day: -1, time: "15:00", topic: "Interview prep" }] };
    expect(getPriority(prepared, today).reasons.map((r) => r.kind)).toEqual(["no-session"]);
  });

  it("counts only the latest of several overdue tasks", () => {
    const late = (id: string, dueDay: number) => ({ id, title: id, dueDay, done: false });
    const student = { ...calm, tasks: [late("a", -2), late("b", -6), late("c", -1)] };
    expect(getPriority(student, today).reasons).toEqual([
      { kind: "overdue", points: 26, text: "b 6 days overdue", itemId: "b" },
    ]);
  });

  it("caps how much a very late task can add", () => {
    const student = { ...calm, tasks: [{ id: "a", title: "Essay", dueDay: -90, done: false }] };
    expect(getPriority(student, today).score).toBe(35);
  });

  it("doesn't count a note as contact", () => {
    const student: Student = {
      ...calm,
      log: [{ day: -1, kind: "note", text: "" }, { day: -21, kind: "session", text: "" }],
    };
    expect(getPriority(student, today).reasons[0].text).toBe("No contact in 21 days");
  });

  it("gives the same groups whichever day the demo is opened", () => {
    for (let offset = 0; offset < 7; offset++) {
      const date = toDate(offset, today);
      const groups = students.map((s) => getPriority(avoidWeekends(s, date), date).group);
      const count = (group: string) => groups.filter((g) => g === group).length;
      expect([count("now"), count("week"), count("track")]).toEqual([6, 10, 19]);
    }
  });
});

describe("asksForSession", () => {
  it("asks when nothing is booked", () => {
    expect(asksForSession(getPriority({ ...calm, sessions: [] }, today))).toBe(true);
    expect(asksForSession(getPriority(calm, today))).toBe(false);
  });

  it("leaves it to interview prep when an interview is close", () => {
    const student = { ...calm, sessions: [], interviews: [{ school: "Tufts", day: 3 }] };
    expect(asksForSession(getPriority(student, today))).toBe(false);
  });
});
