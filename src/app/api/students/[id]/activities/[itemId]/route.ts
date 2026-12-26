import type { Student } from "@/data/types";
import { putActivity, removeActivity } from "@/logic/edits";
import { readActivity } from "@/server/application";
import { editStudent } from "@/server/caseload";
import { ApiError, Body, readToday, route } from "@/server/http";

type Context = RouteContext<"/api/students/[id]/activities/[itemId]">;

function requireItem(student: Student, itemId: string) {
  if (!student.activities.some((item) => item.id === itemId)) throw new ApiError(404, "This activity no longer exists.");
}

export const PUT = route<Context>(async (request, { params, userId }) => {
  const { id, itemId } = await params;
  const activity = readActivity(await Body.read(request), itemId);
  return editStudent(userId, id, readToday(request), (s) => {
    requireItem(s, itemId);
    return putActivity(s, activity);
  });
});

export const DELETE = route<Context>(async (request, { params, userId }) => {
  const { id, itemId } = await params;
  return editStudent(userId, id, readToday(request), (s) => {
    requireItem(s, itemId);
    return removeActivity(s, itemId);
  });
});
