import { checkPassword, deleteGuest } from "@/server/accounts";
import { getDb } from "@/server/db";
import { Body, publicRoute } from "@/server/http";
import { createSession, findSessionUser, readToken, signedInResponse } from "@/server/sessions";

export const POST = publicRoute(async (request) => {
  const body = await Body.read(request);
  const email = body.text("email", "Email").toLowerCase();
  const user = await checkPassword(email, body.password("password"));
  // Nobody can get back to the demo they were using, so clear it away.
  const visitor = await findSessionUser(readToken(request));
  if (visitor?.email === null) await deleteGuest(visitor.id);
  return signedInResponse(request, user, await createSession(getDb(), user.id));
});
