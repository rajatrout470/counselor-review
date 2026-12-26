import { setDetails } from "@/logic/edits";
import { deleteStudent, editStudent, getStudent } from "@/server/caseload";
import { readDetails } from "@/server/details";
import { Body, readToday, route } from "@/server/http";

type Context = RouteContext<"/api/students/[id]">;

export const GET = route<Context>(async (request, { params, userId }) => getStudent(userId, (await params).id, readToday(request)));

/** Replaces the basic details. Lists such as tasks have their own routes. */
export const PUT = route<Context>(async (request, { params, userId }) => {
  const details = readDetails(await Body.read(request));
  return editStudent(userId, (await params).id, readToday(request), (s) => setDetails(s, details));
});

export const DELETE = route<Context>(async (_request, { params, userId }) => {
  await deleteStudent(userId, (await params).id);
  return { deleted: true };
});
