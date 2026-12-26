// Copies everything from the SQLite file the app used before. Run it once, after
// db:setup. The SQLite file is only read. Everyone has to sign in again.
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("Add your Neon connection string to .env.local first.");
  process.exit(1);
}

const file = process.argv[2] ?? fileURLToPath(new URL("../data/caseload.db", import.meta.url));
const sqlite = new Database(file, { readonly: true, fileMustExist: true });
// The default of 250 ms is too short for a database far away. See src/server/db.ts.
setDefaultAutoSelectFamilyAttemptTimeout(1_000);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15_000 });
await client.connect();
try {
  await client.query("BEGIN");
  const { rows } = await client.query("SELECT 1 FROM users LIMIT 1");
  if (rows.length > 0) throw new Error("The new database already has accounts, so nothing was imported.");

  // Students from before accounts existed (user 0) have no owner to go to.
  const tables = {
    users: ["id", "name", "email", "password_hash"],
    students: ["user_id", "id", "record", "saved_on", "version", "previous_record", "previous_saved_on"],
    reviews: ["user_id", "week", "student_id"],
  };
  for (const [table, columns] of Object.entries(tables)) {
    const owned = table === "users" ? "" : "WHERE user_id <> 0";
    const items = sqlite.prepare(`SELECT ${columns.join(", ")} FROM ${table} ${owned}`).all();
    const places = columns.map((_, i) => `$${i + 1}`).join(", ");
    for (const item of items) {
      await client.query(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${places})`, columns.map((c) => item[c]));
    }
    console.log(`${table}: ${items.length} copied`);
  }
  // So the next account gets an ID nobody has.
  await client.query("SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT COALESCE(MAX(id), 0) + 1 FROM users), false)");
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  console.error(`Import stopped: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client.end();
  sqlite.close();
}
