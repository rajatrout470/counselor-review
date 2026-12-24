import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import { avoidWeekends, toDate } from "./dates";

const thursday = new Date(2026, 11, 24);
const owen = students.find((s) => s.id === "owen-brandt")!;

describe("dates", () => {
  it("turns a relative day into a calendar date", () => {
    expect(toDate(16, thursday)).toEqual(new Date(2027, 0, 9));
    expect(toDate(-24, thursday)).toEqual(new Date(2026, 10, 30));
  });

  it("moves a Saturday session to Monday", () => {
    expect(avoidWeekends(owen, thursday).sessions[0].day).toBe(18);
  });

  it("never leaves an interview or session on a weekend", () => {
    for (let offset = 0; offset < 7; offset++) {
      const today = toDate(offset, thursday);
      for (const student of students.map((s) => avoidWeekends(s, today))) {
        for (const { day } of [...student.interviews, ...student.sessions]) {
          expect([0, 6]).not.toContain(toDate(day, today).getDay());
        }
      }
    }
  });
});
