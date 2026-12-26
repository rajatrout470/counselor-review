import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/server/cookieName";

/**
 * Sends visitors without a session cookie to sign in before a page appears.
 * This is only a shortcut. The API checks the session on every request.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!api/|_next/|login$|signup$|favicon.ico$|icon.svg$|apple-icon.png$).*)"],
};
