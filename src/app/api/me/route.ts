import { getAccount } from "@/server/accounts";
import { route } from "@/server/http";

export const GET = route((_request, { userId }) => getAccount(userId));
