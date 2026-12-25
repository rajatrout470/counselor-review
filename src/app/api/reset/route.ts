import { resetCaseload } from "@/server/caseload";
import { route } from "@/server/http";

/** Replaces this counselor's caseload with the original demo students. */
export const POST = route(async (_request, { userId }) => {
  await resetCaseload(userId);
  return { reset: true };
});
