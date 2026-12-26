import { describe, expect, it } from "vitest";
import { students } from "@/data/students";
import type { Essay, Student, WorkActivity } from "@/data/types";
import { ACTIVITY_TYPES, activitiesFromRecord, checkActivity, checkApplication, getRules } from "./application";

const find = (id: string) => students.find((s) => s.id === id)!;
const owen = find("owen-brandt");
const essay = (patch: Partial<Essay>): Essay => ({ id: "e", title: "Personal statement", limit: 5300, status: "final", text: "Text", feedback: "", ...patch });
const activity = (patch: Partial<WorkActivity>): WorkActivity => ({
  id: "a", type: "Research", name: "Lab", organization: "", hours: 10, description: "Text", isMeaningful: false, whyMeaningful: "", ...patch,
});
const check = (student: Student, key: string) => checkApplication(student, []).find((c) => c.key === key);

describe("checkApplication", () => {
  it("is complete only with a final essay that fits", () => {
    const withEssay = (patch: Partial<Essay>) => check({ ...owen, essays: [essay(patch)] }, "Personal statement");
    expect(withEssay({ text: "x".repeat(5300) })?.isDone).toBe(true);
    expect(withEssay({ text: "x".repeat(5301) })).toMatchObject({ isDone: false, detail: "1 character over the limit" });
    expect(withEssay({ status: "drafting" })?.isDone).toBe(false);
    expect(withEssay({ status: "review" })).toMatchObject({ isDone: false, detail: "A draft is waiting for you to read" });
    expect(withEssay({ text: "" })).toMatchObject({ isDone: false, detail: "Not started" });
  });

  it("asks MD/PhD applicants for three essays and DO applicants for no most meaningful", () => {
    const keys = (id: string) => checkApplication(find(id), []).map((c) => c.key);
    expect(keys("kofi-mensah")).toEqual(["Personal statement", "MD/PhD essay", "Significant research essay", "activities", "meaningful", "academic"]);
    expect(keys("caleb-stone")).toEqual(["Personal statement", "activities", "academic"]);
  });

  it("limits AMCAS to 15 activities and 3 most meaningful", () => {
    const list = (count: number, patch: Partial<WorkActivity>) => ({ ...owen, activities: Array.from({ length: count }, () => activity(patch)) });
    expect(check(list(15, {}), "activities")?.isDone).toBe(true);
    expect(check(list(16, {}), "activities")).toMatchObject({ isDone: false, detail: "1 more than the 15 allowed" });
    const meaningful = { isMeaningful: true, whyMeaningful: "Text" };
    expect(check(list(3, meaningful), "meaningful")?.isDone).toBe(true);
    expect(check(list(4, meaningful), "meaningful")?.isDone).toBe(false);
    expect(check(list(1, {}), "meaningful")?.isDone).toBe(false);
  });
});

describe("checkActivity", () => {
  it("uses each service's description limit", () => {
    const long = activity({ description: "x".repeat(650) });
    expect(checkActivity(long, getRules(owen))).toEqual([]);
    expect(checkActivity(long, getRules(find("caleb-stone")))).toEqual(["Description is 50 characters over the limit"]);
  });

  it("wants hours, but accepts zero", () => {
    expect(checkActivity(activity({ hours: null }), getRules(owen))).toEqual(["Hours missing"]);
    expect(checkActivity(activity({ hours: 0 }), getRules(owen))).toEqual([]);
  });
});

describe("activitiesFromRecord", () => {
  it("lists a clinical job once and leaves unclear hours out", () => {
    const list = activitiesFromRecord(owen, () => "id");
    expect(list.map((a) => [a.type, a.name, a.hours])).toEqual([
      ["Paid employment, medical", "Emergency room scribe", 640],
      ["Research", "Plant genetics lab", null],
      ["Community service, not medical", "Food pantry", 180],
      ["Leadership", "Scribe trainer", null],
    ]);
  });

  it("only uses types the application offers, here and in the demo data", () => {
    const all = students.flatMap((s) => [...s.activities, ...activitiesFromRecord(s, () => "id")]);
    expect(all.filter((a) => !ACTIVITY_TYPES.includes(a.type))).toEqual([]);
  });
});
