import { undoEdit } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

/** Takes back the change that produced this version. */
export const POST = route<RouteContext<"/api/students/[id]/undo">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const version = body.integer("version", "Version", 1, Number.MAX_SAFE_INTEGER);
  return undoEdit(userId, (await params).id, readToday(request), version);
});
