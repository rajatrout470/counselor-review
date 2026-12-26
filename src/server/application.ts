import type { Essay, EssayStatus, WorkActivity } from "@/data/types";
import { ACTIVITY_TYPES, ESSAY_STATUS_LABELS } from "@/logic/application";
import type { Body } from "./http";

// Text can be longer than the application allows, so a draft can be saved and
// cut down later. The app shows how far over it is.
const MAX_ESSAY = 30_000;
const MAX_DESCRIPTION = 5_000;

export function readEssay(body: Body, id: string): Essay {
  return {
    id,
    title: body.text("title", "Title"),
    limit: body.integer("limit", "Character limit", 1, 20_000),
    status: body.oneOf("status", Object.keys(ESSAY_STATUS_LABELS) as EssayStatus[]),
    text: body.optionalText("text", "Draft", MAX_ESSAY),
    feedback: body.optionalText("feedback", "Feedback", MAX_DESCRIPTION),
  };
}

export function readActivity(body: Body, id: string): WorkActivity {
  return {
    id,
    type: body.oneOf("type", ACTIVITY_TYPES),
    name: body.text("name", "Name"),
    organization: body.optionalText("organization", "Organization"),
    hours: body.has("hours") ? body.integer("hours", "Hours", 0, 100_000) : null,
    description: body.optionalText("description", "Description", MAX_DESCRIPTION),
    isMeaningful: body.boolean("isMeaningful"),
    whyMeaningful: body.optionalText("whyMeaningful", "Why it mattered", MAX_DESCRIPTION),
  };
}
