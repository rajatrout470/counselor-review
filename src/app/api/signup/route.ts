import { createAccount } from "@/server/accounts";
import { Body, publicRoute } from "@/server/http";
import { signedInResponse } from "@/server/sessions";

export const POST = publicRoute(async (request) => {
  const body = await Body.read(request);
  const name = body.text("name", "Name", 100);
  const email = body.text("email", "Email").toLowerCase();
  return signedInResponse(request, await createAccount(name, email, body.password("password")), 201);
});
