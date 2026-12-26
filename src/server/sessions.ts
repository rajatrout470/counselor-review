import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import type { Account } from "@/data/types";
import { getDb, type Queryable } from "./db";

type User = Account & { id: number };

const SESSION_COOKIE = "caseload_session";
const SESSION_SECONDS = 30 * 24 * 60 * 60;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** The token in the visitor's cookie, which may have expired. */
export function readToken(request: NextRequest): string | undefined {
  return request.cookies.get(SESSION_COOKIE)?.value;
}

/** Starts a session and returns the secret token for the cookie. */
export async function createSession(db: Queryable, userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  await db.query("DELETE FROM sessions WHERE expires_at < $1", [new Date(now)]);
  await db.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    hashToken(token),
    userId,
    new Date(now + SESSION_SECONDS * 1000),
  ]);
  return token;
}

export async function findSessionUser(token: string | undefined): Promise<User | undefined> {
  if (!token) return undefined;
  const { rows } = await getDb().query<User>(
    `SELECT users.id, users.name, users.email FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE token_hash = $1 AND expires_at > $2`,
    [hashToken(token), new Date(Date.now())],
  );
  return rows[0];
}

export async function endSession(token: string | undefined) {
  if (token) await getDb().query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
}

function cookie(request: Request, value: string, maxAge: number): string {
  // Browsers refuse Secure cookies over plain HTTP, which is how it runs locally.
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol;
  const secure = protocol.startsWith("https") ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function signedInResponse(request: Request, { name, email }: Account, token: string, status = 200): Response {
  return Response.json(
    { name, email },
    { status, headers: { "Set-Cookie": cookie(request, token, SESSION_SECONDS) } },
  );
}

export function signedOutResponse(request: Request, status = 200): Response {
  return Response.json({ signedOut: true }, { status, headers: { "Set-Cookie": cookie(request, "", 0) } });
}
