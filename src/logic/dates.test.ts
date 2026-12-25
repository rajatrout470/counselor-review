import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import { avoidWeekends, daysBetween, formatDay, formatTime, shiftDays, toDate, toIsoDate } from "./dates";

const thursday = new Date(2026, 11, 24);
const owen = students.find((s) => s.id === "owen-brandt")!;

describe("dates", () => {
  it("turns a relative day into a calendar date", () => {
    expect(toDate(16, thursday)).toEqual(new Date(2027, 0, 9));
    expect(toDate(-24, thursday)).toEqual(new Date(2026, 10, 30));
  });

  it("formats days and times for reading", () => {
    expect(formatDay(4, thursday)).toBe("Mon 28 Dec");
    expect([formatTime("16:00"), formatTime("09:30"), formatTime("12:00")]).toEqual(["4 pm", "9:30 am", "12 pm"]);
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

  it("counts days between a saved date and today", () => {
    expect(toIsoDate(thursday)).toBe("2026-12-24");
    expect(daysBetween("2026-12-24", thursday)).toBe(0);
    expect(daysBetween("2026-12-21", thursday)).toBe(3);
    expect(daysBetween("not a date", thursday)).toBeNaN();
  });

  it("moves every date when days have passed", () => {
    const later = shiftDays(owen, -2);
    expect(later.tasks[0].dueDay).toBe(-11);
    expect(later.sessions[0].day).toBe(14);
    expect(later.log[0].day).toBe(-26);
    expect(later.profile.mcatScores[1].recordedDay).toBe(-26);
  });
});
