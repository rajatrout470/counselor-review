import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Account } from "@/data/types";
import { addDemoStudents } from "./caseload";
import { getDb } from "./db";
import { ApiError } from "./http";

type User = Account & { id: number };

const MIN_PASSWORD_LENGTH = 8;
const MAX_ATTEMPTS = 10;
const LOCK_MS = 15 * 60 * 1000;

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // Slow on purpose: about 128 MB of work for every guess.
    const cost = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
    scrypt(password.normalize(), salt, 64, cost, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt)).toString("hex")}`;
}

async function isCorrect(password: string, hash: string): Promise<boolean> {
  const [salt, key] = hash.split(":");
  return timingSafeEqual(await derive(password, salt), Buffer.from(key, "hex"));
}

/** Checked when no account matches, so both cases take the same time. */
const UNUSED_HASH = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function createAccount(name: string, email: string, password: string): Promise<User> {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, "Enter a full email address.");
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(400, `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`);
  }
  const hash = await hashPassword(password);
  return getDb().transaction(async (tx) => {
    const { rows } = await tx.query<{ id: number }>(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id",
      [name, email, hash],
    );
    if (!rows[0]) throw new ApiError(409, "This email already has an account. Sign in instead.");
    await addDemoStudents(tx, rows[0].id);
    return { id: rows[0].id, name, email };
  });
}

/**
 * Counts a try and returns how many there have been since the count last started.
 * One statement, so guesses sent all at once are each counted.
 */
async function countAttempt(email: string): Promise<number> {
  const now = Date.now();
  const { rows } = await getDb().query<{ count: number }>(
    `INSERT INTO login_attempts AS a (email, count, locked_until) VALUES ($1, 1, $2)
     ON CONFLICT (email) DO UPDATE SET
       count = CASE WHEN a.locked_until < $3 THEN 1 ELSE a.count + 1 END,
       -- Tries made while locked don't make the wait longer.
       locked_until = CASE WHEN a.count >= $4 AND a.locked_until >= $3 THEN a.locked_until ELSE $2 END
     RETURNING count`,
    [email, new Date(now + LOCK_MS), new Date(now), MAX_ATTEMPTS],
  );
  return rows[0].count;
}

export async function checkPassword(email: string, password: string): Promise<User> {
  if ((await countAttempt(email)) > MAX_ATTEMPTS) {
    throw new ApiError(429, "Too many tries. Wait 15 minutes and try again.");
  }
  const { rows } = await getDb().query<User & { password_hash: string }>("SELECT * FROM users WHERE email = $1", [email]);
  const user = rows[0];
  const matches = await isCorrect(password, user?.password_hash ?? UNUSED_HASH);
  if (!user || !matches) throw new ApiError(401, "That email and password don't match.");
  await getDb().query("DELETE FROM login_attempts WHERE email = $1", [email]);
  return user;
}

export async function getAccount(userId: number): Promise<Account> {
  const { rows } = await getDb().query<Account>("SELECT name, email FROM users WHERE id = $1", [userId]);
  return rows[0];
}
