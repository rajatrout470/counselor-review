import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import { findDataIssues } from "./dataChecks";

const today = new Date(2026, 11, 24);

function issuesFor(id: string): string[] {
  const student = students.find((s) => s.id === id)!;
  return findDataIssues(student, today).map((i) => `${i.field} ${i.kind}`);
}

describe("findDataIssues", () => {
  it.each([
    ["owen-brandt", ["mcat conflict", "research unclear"]],
    ["caleb-stone", ["graduation conflict"]],
    ["olivia-park", ["gpa conflict"]],
    ["ines-duarte", ["gpa missing"]],
    ["jordan-pike", ["mcat missing"]],
    ["leo-fontaine", ["mcat missing"]],
    ["nadia-rahman", ["status outdated"]],
    ["marcus-bell", ["clinical unclear"]],
  ])("finds the problems in %s", (id, expected) => {
    expect(issuesFor(id)).toEqual(expected);
  });

  it("finds problems in those eight records only", () => {
    expect(students.filter((s) => findDataIssues(s, today).length > 0)).toHaveLength(8);
  });

  it("doesn't ask for a score from a student who is still studying", () => {
    expect(issuesFor("aisha-karim")).toEqual([]);
  });

  it("keeps every conflicting value with its source", () => {
    const owen = students.find((s) => s.id === "owen-brandt")!;
    expect(findDataIssues(owen, today)[0].options).toEqual([
      { value: 508, source: "Intake form", recordedDay: -130 },
      { value: 511, source: "Session note", recordedDay: -24 },
    ]);
  });
});
