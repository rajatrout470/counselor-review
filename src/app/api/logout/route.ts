import { SESSION_COOKIE } from "@/server/cookieName";
import { publicRoute } from "@/server/http";
import { endSession, signedOutResponse } from "@/server/sessions";

/** Public, so signing out also works when the session has already ended. */
export const POST = publicRoute(async (request) => {
  await endSession(request.cookies.get(SESSION_COOKIE)?.value);
  return signedOutResponse(request);
});
