import type { Student } from "@/data/types";
import { putEssay, removeEssay } from "@/logic/edits";
import { readEssay } from "@/server/application";
import { editStudent } from "@/server/caseload";
import { ApiError, Body, readToday, route } from "@/server/http";

type Context = RouteContext<"/api/students/[id]/essays/[itemId]">;

function requireItem(student: Student, itemId: string) {
  if (!student.essays.some((item) => item.id === itemId)) throw new ApiError(404, "This essay no longer exists.");
}

export const PUT = route<Context>(async (request, { params, userId }) => {
  const { id, itemId } = await params;
  const essay = readEssay(await Body.read(request), itemId);
  return editStudent(userId, id, readToday(request), (s) => {
    requireItem(s, itemId);
    return putEssay(s, essay);
  });
});

export const DELETE = route<Context>(async (request, { params, userId }) => {
  const { id, itemId } = await params;
  return editStudent(userId, id, readToday(request), (s) => {
    requireItem(s, itemId);
    return removeEssay(s, itemId);
  });
});
