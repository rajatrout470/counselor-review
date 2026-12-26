import { randomUUID } from "node:crypto";
import { addTask } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

export const POST = route<RouteContext<"/api/students/[id]/tasks">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const task = { id: randomUUID(), title: body.text("title", "Title"), dueDay: body.futureDay("day"), done: false };
  return editStudent(userId, (await params).id, readToday(request), (s) => addTask(s, task));
}, 201);
