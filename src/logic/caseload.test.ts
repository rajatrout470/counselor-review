import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import { buildCaseload, getUpcoming } from "./caseload";
import { avoidWeekends } from "./dates";

const today = new Date(2026, 11, 24);
const caseload = buildCaseload(students.map((s) => ({ ...avoidWeekends(s, today), version: 1 })), today);

describe("buildCaseload", () => {
  it("puts the most urgent students first and breaks ties by the sooner date", () => {
    expect(caseload.slice(0, 6).map((e) => e.student.name)).toEqual([
      "Maya Okafor",
      "Tomás Rivera",
      "Priyanka Shah",
      "Grace Lindqvist",
      "Daniel Whitfield",
      "Owen Brandt",
    ]);
  });
});

describe("getUpcoming", () => {
  it("lists only the days asked for, soonest first", () => {
    const days = getUpcoming(caseload, 7).map((e) => e.day);
    expect(days.length).toBeGreaterThan(0);
    expect(days.every((d) => d >= 0 && d <= 7)).toBe(true);
    expect(days).toEqual([...days].sort((a, b) => a - b));
  });
});
