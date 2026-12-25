import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import { findDataIssues } from "./dataChecks";
import { addLogEntry, bookSession, checkValue, correctField, setTaskDone } from "./edits";
import { getPriority } from "./priority";

const today = new Date(2026, 11, 24);
const owen = students.find((s) => s.id === "owen-brandt")!;
const maya = students.find((s) => s.id === "maya-okafor")!;

describe("edits", () => {
  it("brings Owen down the list as each problem is fixed", () => {
    expect(getPriority(owen, today).score).toBe(54);

    const received = setTaskDone(owen, "owen-letter-writer-list", true);
    expect(getPriority(received, today).group).toBe("week");

    const spoken = addLogEntry(received, { day: 0, kind: "check-in", text: "All good." });
    const scored = correctField(spoken, "mcat", "511");
    const cleared = correctField(scored, "research", "210");
    expect(getPriority(cleared, today)).toEqual({ score: 0, group: "track", reasons: [] });
  });

  it("doesn't change the original record", () => {
    correctField(owen, "mcat", "511");
    expect(owen.profile.mcatScores).toHaveLength(2);
  });

  it("clears Maya's interview warning when prep is booked", () => {
    const booked = bookSession(maya, { day: 1, time: "15:00", topic: "Interview prep" });
    expect(getPriority(booked, today).group).toBe("track");
  });

  it("can fix every kind of problem in the demo records", () => {
    const fixes = { mcat: "510", gpa: "3.6", graduation: "2024-12", status: "Graduated", clinical: "300", research: "200", volunteering: "100" };
    for (const student of students) {
      const fixed = findDataIssues(student, today).reduce(
        (current, issue) => correctField(current, issue.field, fixes[issue.field]),
        student,
      );
      expect(findDataIssues(fixed, today)).toEqual([]);
    }
  });

  it("rejects values that can't be right", () => {
    expect(checkValue("mcat", "530")).not.toBeNull();
    expect(checkValue("mcat", "511")).toBeNull();
    expect(checkValue("gpa", "4.5")).not.toBeNull();
    expect(checkValue("clinical", "about 200")).not.toBeNull();
  });
});
