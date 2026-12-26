// Creates the tables in the database that DATABASE_URL points to.
import { readFileSync } from "node:fs";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("Add your Neon connection string to .env.local first.");
  process.exit(1);
}

// The default of 250 ms is too short for a database far away. See src/server/db.ts.
setDefaultAutoSelectFamilyAttemptTimeout(1_000);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15_000 });
await client.connect();
try {
  await client.query(readFileSync(new URL("../src/server/schema.sql", import.meta.url), "utf8"));
  console.log("Database is ready.");
} finally {
  await client.end();
}
