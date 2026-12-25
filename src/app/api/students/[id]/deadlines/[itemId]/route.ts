import { setDeadlineDone } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { ApiError, Body, readToday, route } from "@/server/http";

/** Marks a deadline done, or reopens it. */
export const PATCH = route<RouteContext<"/api/students/[id]/deadlines/[itemId]">>(async (request, { params, userId }) => {
  const { id, itemId } = await params;
  const done = (await Body.read(request)).boolean("done");
  return editStudent(userId, id, readToday(request), (s) => {
    if (!s.deadlines.some((item) => item.id === itemId)) throw new ApiError(404, "This deadline no longer exists.");
    return setDeadlineDone(s, itemId, done);
  });
});
