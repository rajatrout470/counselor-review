import type { Stage, StudentDetails } from "@/data/types";
import { STAGE_LABELS } from "@/logic/caseload";
import type { Body } from "./http";

export function readDetails(body: Body): StudentDetails {
  return {
    name: body.text("name", "Name", 100),
    pronouns: body.optionalText("pronouns", "Pronouns", 40),
    stage: body.oneOf("stage", Object.keys(STAGE_LABELS) as Stage[]),
    degree: body.oneOf("degree", ["MD", "DO", "MD/PhD"]),
    cycle: body.integer("cycle", "Application year", 2000, 2100),
    reapplicant: body.boolean("reapplicant"),
    status: body.optionalText("status", "Current status"),
    school: body.optionalText("school", "School"),
    major: body.optionalText("major", "Degree"),
    homeState: body.optionalText("homeState", "Home state") || null,
  };
}
