import { randomUUID } from "node:crypto";
import { putActivity } from "@/logic/edits";
import { readActivity } from "@/server/application";
import { editStudent } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

export const POST = route<RouteContext<"/api/students/[id]/activities">>(async (request, { params, userId }) => {
  const activity = readActivity(await Body.read(request), randomUUID());
  return editStudent(userId, (await params).id, readToday(request), (s) => putActivity(s, activity));
}, 201);
