import { randomUUID } from "node:crypto";
import { activitiesFromRecord } from "@/logic/application";
import { editStudent } from "@/server/caseload";
import { ApiError, readToday, route } from "@/server/http";

/** Starts an empty activities list from the experience in the student's record. */
export const POST = route<RouteContext<"/api/students/[id]/activities/from-record">>(async (request, { params, userId }) =>
  editStudent(userId, (await params).id, readToday(request), (s) => {
    if (s.activities.length > 0) throw new ApiError(409, "This student already has an activities list.");
    return { ...s, activities: activitiesFromRecord(s, randomUUID) };
  }), 201);
