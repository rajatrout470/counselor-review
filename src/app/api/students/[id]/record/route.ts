import type { IssueField } from "@/logic/dataChecks";
import { checkValue, correctField } from "@/logic/edits";
import { editStudent } from "@/server/caseload";
import { ApiError, Body, readToday, route } from "@/server/http";

const FIELDS: IssueField[] = ["gpa", "graduation", "mcat", "status", "clinical", "research", "volunteering"];

/** Sets one field to the value the counselor confirmed. */
export const PATCH = route<RouteContext<"/api/students/[id]/record">>(async (request, { params, userId }) => {
  const body = await Body.read(request);
  const field = body.oneOf("field", FIELDS);
  const value = body.text("value", "Value");
  const problem = checkValue(field, value);
  if (problem) throw new ApiError(400, problem);
  return editStudent(userId, (await params).id, readToday(request), (s) => correctField(s, field, value));
});
