import { randomUUID } from "node:crypto";
import { addDeadline } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

export const POST = route<RouteContext<"/api/students/[id]/deadlines">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const deadline = { id: randomUUID(), title: body.text("title", "Title"), day: body.futureDay("day"), done: false };
  return editStudent(userId, (await params).id, readToday(request), (s) => addDeadline(s, deadline));
}, 201);
