import { publicRoute } from "@/server/http";
import { endSession, readToken, signedOutResponse } from "@/server/sessions";

/** Public, so signing out also works when the session has already ended. */
export const POST = publicRoute(async (request) => {
  await endSession(readToken(request));
  return signedOutResponse(request);
});
