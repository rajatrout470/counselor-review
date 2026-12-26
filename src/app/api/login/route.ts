import { checkPassword } from "@/server/accounts";
import { Body, publicRoute } from "@/server/http";
import { signedInResponse } from "@/server/sessions";

export const POST = publicRoute(async (request) => {
  const body = await Body.read(request);
  const email = body.text("email", "Email").toLowerCase();
  return signedInResponse(request, await checkPassword(email, body.password("password")));
});
