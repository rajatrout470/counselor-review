import { connection, type NextRequest } from "next/server";
import { fromIsoDate } from "@/logic/dates";
import { findSessionUser, readToken } from "./sessions";

/** An error whose message is written for the counselor to read. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * A route anyone can call, signed in or not. The handler returns data to send
 * as JSON, or a whole Response when it also sets a cookie.
 */
export function publicRoute<Context>(
  handler: (request: NextRequest, context: Context) => unknown,
  successStatus = 200,
) {
  return async (request: NextRequest, context: Context): Promise<Response> => {
    // Every route needs a real visitor, so never run one at build time.
    await connection();
    try {
      // Browsers say when a request comes from another website. Never act on those.
      if (request.headers.get("sec-fetch-site") === "cross-site") {
        throw new ApiError(403, "This request came from another website.");
      }
      const result = await handler(request, context);
      return result instanceof Response ? result : Response.json(result, { status: successStatus });
    } catch (error) {
      if (error instanceof ApiError) {
        return Response.json({ error: error.message }, { status: error.status });
      }
      console.error(error);
      return Response.json({ error: "Something went wrong on the server. Try again." }, { status: 500 });
    }
  };
}

/** A route for counselors and guests with a session. Use this one unless there's a reason not to. */
export function route<Context>(
  handler: (request: NextRequest, context: Context & { userId: number }) => unknown,
  successStatus?: number,
) {
  return publicRoute<Context>(async (request, context) => {
    const user = await findSessionUser(readToken(request));
    if (!user) throw new ApiError(401, "Your session has ended. Sign in again.");
    return handler(request, { ...context, userId: user.id });
  }, successStatus);
}

/**
 * The counselor's own date, from ?today=2026-12-28. Days in a record are
 * relative, and the server may be in another time zone.
 */
export function readToday(request: NextRequest): Date {
  const today = fromIsoDate(request.nextUrl.searchParams.get("today") ?? "");
  if (!today) throw new ApiError(400, "Add ?today= with a date, such as 2026-12-28.");
  return today;
}

const MAX_DAYS_AWAY = 3650;

/** A request body, read one checked field at a time. */
export class Body {
  private constructor(private readonly fields: Record<string, unknown>) {}

  static async read(request: NextRequest): Promise<Body> {
    const json: unknown = await request.json().catch(() => null);
    if (typeof json !== "object" || json === null || Array.isArray(json)) {
      throw new ApiError(400, "Send a JSON object.");
    }
    return new Body(json as Record<string, unknown>);
  }

  /** False for null as well as missing. */
  has(key: string): boolean {
    return (this.fields[key] ?? null) !== null;
  }

  /** Empty if it is missing. */
  optionalText(key: string, label: string, maxLength = 200): string {
    const value = this.fields[key] ?? "";
    if (typeof value !== "string") throw new ApiError(400, `${label} must be text.`);
    const text = value.trim();
    if (text.length > maxLength) throw new ApiError(400, `${label} can be up to ${maxLength} characters.`);
    return text;
  }

  text(key: string, label: string, maxLength?: number): string {
    const text = this.optionalText(key, label, maxLength);
    if (!text) throw new ApiError(400, `${label} can't be empty.`);
    return text;
  }

  /** Kept exactly as typed, spaces included. */
  password(key: string): string {
    const value = this.fields[key];
    if (typeof value !== "string" || !value) throw new ApiError(400, "Enter your password.");
    if (value.length > 200) throw new ApiError(400, "Passwords can be up to 200 characters.");
    return value;
  }

  integer(key: string, label: string, min: number, max: number): number {
    const value = this.fields[key];
    if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
      throw new ApiError(400, `${label} must be a whole number from ${min} to ${max}.`);
    }
    return value;
  }

  /** Days from today. New dates can't be in the past. */
  futureDay(key: string): number {
    const value = this.fields[key];
    if (typeof value !== "number" || !Number.isInteger(value)) throw new ApiError(400, "Choose a date.");
    if (value < 0) throw new ApiError(400, "Choose today or a later date.");
    if (value > MAX_DAYS_AWAY) throw new ApiError(400, "Choose a date in the next ten years.");
    return value;
  }

  boolean(key: string): boolean {
    const value = this.fields[key];
    if (typeof value !== "boolean") throw new ApiError(400, `"${key}" must be true or false.`);
    return value;
  }

  oneOf<T extends string>(key: string, options: readonly T[]): T {
    const value = this.fields[key];
    const match = options.find((option) => option === value);
    if (!match) throw new ApiError(400, `"${key}" must be one of: ${options.join(", ")}.`);
    return match;
  }

  textList(key: string, maxItems = 1000): string[] {
    const value = this.fields[key];
    if (!Array.isArray(value) || value.length > maxItems || !value.every((v) => typeof v === "string")) {
      throw new ApiError(400, `"${key}" must be a list of text.`);
    }
    return value;
  }
}
