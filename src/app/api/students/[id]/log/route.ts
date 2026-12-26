import { addLogEntry } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

/** Adds a check-in or note, dated today. */
export const POST = route<RouteContext<"/api/students/[id]/log">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const kind = body.oneOf("kind", ["check-in", "note"]);
  const text = body.text("text", "The note", 5000);
  return editStudent(userId, (await params).id, readToday(request), (s) => addLogEntry(s, { day: 0, kind, text }));
}, 201);
