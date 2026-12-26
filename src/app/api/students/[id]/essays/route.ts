import { randomUUID } from "node:crypto";
import { putEssay } from "@/logic/edits";
import { readEssay } from "@/server/application";
import { editStudent } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

export const POST = route<RouteContext<"/api/students/[id]/essays">>(async (request, { params, userId }) => {
  const essay = readEssay(await Body.read(request), randomUUID());
  return editStudent(userId, (await params).id, readToday(request), (s) => putEssay(s, essay));
}, 201);
