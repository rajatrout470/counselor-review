import { addInterview } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

export const POST = route<RouteContext<"/api/students/[id]/interviews">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const interview = { school: body.text("school", "School"), day: body.futureDay("day") };
  return editStudent(userId, (await params).id, readToday(request), (s) => addInterview(s, interview));
}, 201);
