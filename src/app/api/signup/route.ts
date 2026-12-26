import { createAccount } from "@/server/accounts";
import { getDb } from "@/server/db";
import { Body, publicRoute } from "@/server/http";
import { createSession, endSession, findSessionUser, readToken, signedInResponse } from "@/server/sessions";

export const POST = publicRoute(async (request) => {
  const body = await Body.read(request);
  const name = body.text("name", "Name", 100);
  const email = body.text("email", "Email").toLowerCase();
  const password = body.password("password");
  const token = readToken(request);
  const visitor = await findSessionUser(token);
  const guestId = visitor?.email === null ? visitor.id : null;
  const user = await createAccount(name, email, password, guestId);
  await endSession(token);
  return signedInResponse(request, user, await createSession(getDb(), user.id), 201);
});
