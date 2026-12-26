import { mondayOf } from "@/logic/dates";
import { listReviewed, setReviewed } from "@/server/caseload";
import { Body, readToday, route } from "@/server/http";

/** IDs of the students reviewed this week. The list starts empty every Monday. */
export const GET = route((request, { userId }) => listReviewed(userId, mondayOf(readToday(request))));

export const PATCH = route(async (request, { userId }) => {
  const week = mondayOf(readToday(request));
  const body = await Body.read(request);
  await setReviewed(userId, week, body.textList("studentIds"), body.boolean("reviewed"));
  return listReviewed(userId, week);
});
