import { createGuest } from "@/server/accounts";
import { publicRoute } from "@/server/http";
import { findSessionUser, readToken, signedInResponse, signedOutResponse } from "@/server/sessions";

/** Lets a new visitor in without signing in, with their own copy of the demo students. */
export const POST = publicRoute(async (request) => {
  const token = readToken(request);
  const user = await findSessionUser(token);
  if (user) return { name: user.name, email: user.email };
  // Someone whose session ended should sign in again, not find a demo in place of
  // their students. Clearing the cookie lets them choose the demo from there.
  if (token) return signedOutResponse(request, 401);
  const guest = await createGuest();
  return signedInResponse(request, guest, guest.token, 201);
});
