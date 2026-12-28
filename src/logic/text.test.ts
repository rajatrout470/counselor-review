import { expect, test } from "vitest";
import { count, firstName } from "./text";

test("counts in words that agree", () => {
  expect(count(0, "essay")).toBe("0 essays");
  expect(count(1, "activity", "activities")).toBe("1 activity");
  expect(count(5300, "character")).toBe("5,300 characters");
});

test("takes the first name", () => {
  expect(firstName({ name: "Maya Okafor" })).toBe("Maya");
  expect(firstName({ name: "Prince" })).toBe("Prince");
});
