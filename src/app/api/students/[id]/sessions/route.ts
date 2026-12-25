import { bookSession } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { ApiError, Body, readToday, route } from "@/server/http";

export const POST = route<RouteContext<"/api/students/[id]/sessions">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const session = {
    day: body.futureDay("day"),
    time: body.text("time", "Time"),
    topic: body.text("topic", "Topic"),
  };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(session.time)) throw new ApiError(400, "Choose a time.");
  return editStudent(userId, (await params).id, readToday(request), (s) => bookSession(s, session));
}, 201);
