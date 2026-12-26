import { checkValue, correctField, newStudent } from "@/logic/edits";
import { createStudent, listStudents } from "@/server/caseload";
import { readDetails } from "@/server/details";
import { ApiError, Body, readToday, route } from "@/server/http";

export const GET = route((request, { userId }) => listStudents(userId, readToday(request)));

/** Adds a student. GPA and graduation are optional and can be filled in later. */
export const POST = route(async (request, { userId }) => {
  const today = readToday(request);
  const body = await Body.read(request);
  const details = readDetails(body);
  const known = (["gpa", "graduation"] as const)
    .map((field) => ({ field, value: body.optionalText(field, field) }))
    .filter(({ value }) => value);
  for (const { field, value } of known) {
    const problem = checkValue(field, value);
    if (problem) throw new ApiError(400, problem);
  }
  return createStudent(userId, details.name, today, (id) =>
    known.reduce((student, { field, value }) => correctField(student, field, value), newStudent(id, details)),
  );
}, 201);
