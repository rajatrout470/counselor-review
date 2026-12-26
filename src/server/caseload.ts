import { students as demoStudents } from "@/data/students";
import type { SavedStudent, Student } from "@/data/types";
import { avoidWeekends, daysBetween, shiftDays, toIsoDate } from "@/logic/dates";
import { getDb, type Queryable } from "./db";
import { ApiError } from "./http";

// Every function takes the signed-in counselor and only touches their students.

interface Row {
  id: string;
  record: Student;
  saved_on: string | null;
  version: number;
  previous_record: Student | null;
}

/** Records saved before the app had essays and activities don't include them. */
const NO_APPLICATION = { essays: [], activities: [] };

/** Real days may have passed since the record was saved, so move its dates along. */
function toStudent({ record, saved_on, version }: Row, today: Date): SavedStudent {
  const student =
    saved_on === null ? avoidWeekends(record, today) : shiftDays(record, -daysBetween(saved_on, today));
  return { ...NO_APPLICATION, ...student, version };
}

/** With a lock, other changes to this student wait until the transaction ends. */
async function findRow(db: Queryable, userId: number, id: string, lock: "" | "FOR UPDATE" = ""): Promise<Row> {
  const { rows } = await db.query<Row>(`SELECT * FROM students WHERE user_id = $1 AND id = $2 ${lock}`, [userId, id]);
  if (!rows[0]) throw new ApiError(404, "This student no longer exists.");
  return rows[0];
}

export async function listStudents(userId: number, today: Date): Promise<SavedStudent[]> {
  const { rows } = await getDb().query<Row>("SELECT * FROM students WHERE user_id = $1", [userId]);
  return rows.map((row) => toStudent(row, today));
}

export async function getStudent(userId: number, id: string, today: Date): Promise<SavedStudent> {
  return toStudent(await findRow(getDb(), userId, id), today);
}

/** Applies one change to the latest copy, so two open tabs can't overwrite each other. */
export function editStudent(
  userId: number,
  id: string,
  today: Date,
  edit: (student: Student) => Student,
): Promise<SavedStudent> {
  return getDb().transaction(async (tx) => {
    const { version, ...student } = toStudent(await findRow(tx, userId, id, "FOR UPDATE"), today);
    const changed = edit(student);
    await tx.query(
      `UPDATE students SET previous_record = record, previous_saved_on = saved_on,
       record = $3, saved_on = $4, version = version + 1 WHERE user_id = $1 AND id = $2`,
      [userId, id, JSON.stringify(changed), toIsoDate(today)],
    );
    return { ...changed, version: version + 1 };
  });
}

/** Takes back the last change, unless someone has changed the student since. */
export function undoEdit(userId: number, id: string, today: Date, version: number): Promise<SavedStudent> {
  return getDb().transaction(async (tx) => {
    const row = await findRow(tx, userId, id, "FOR UPDATE");
    if (row.version !== version || row.previous_record === null) {
      throw new ApiError(409, "This student has changed since, so that can't be undone.");
    }
    const { rows } = await tx.query<Row>(
      `UPDATE students SET record = previous_record, saved_on = previous_saved_on, version = version + 1,
       previous_record = NULL, previous_saved_on = NULL WHERE user_id = $1 AND id = $2 RETURNING *`,
      [userId, id],
    );
    return toStudent(rows[0], today);
  });
}

function toSlug(name: string): string {
  const plain = name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return plain.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";
}

/** Saves a new student under a readable ID, such as "grace-lindqvist-2". */
export async function createStudent(
  userId: number,
  name: string,
  today: Date,
  build: (id: string) => Student,
): Promise<SavedStudent> {
  const slug = toSlug(name);
  for (let n = 1; ; n++) {
    const id = n === 1 ? slug : `${slug}-${n}`;
    const { rows } = await getDb().query<Row>(
      `INSERT INTO students (user_id, id, record, saved_on) VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING RETURNING *`,
      [userId, id, JSON.stringify(build(id)), toIsoDate(today)],
    );
    if (rows[0]) return toStudent(rows[0], today);
  }
}

export async function deleteStudent(userId: number, id: string) {
  const { rows } = await getDb().query("DELETE FROM students WHERE user_id = $1 AND id = $2 RETURNING id", [userId, id]);
  if (rows.length === 0) throw new ApiError(404, "This student no longer exists.");
}

export async function listReviewed(userId: number, week: string): Promise<string[]> {
  const { rows } = await getDb().query<{ student_id: string }>(
    "SELECT student_id FROM reviews WHERE user_id = $1 AND week = $2",
    [userId, week],
  );
  return rows.map((r) => r.student_id);
}

export async function setReviewed(userId: number, week: string, ids: string[], isReviewed: boolean) {
  await getDb().query(
    isReviewed
      ? // Selecting from students skips anyone deleted in another tab.
        `INSERT INTO reviews (user_id, week, student_id)
         SELECT user_id, $2, id FROM students WHERE user_id = $1 AND id = ANY($3::text[])
         ON CONFLICT DO NOTHING`
      : "DELETE FROM reviews WHERE user_id = $1 AND week = $2 AND student_id = ANY($3::text[])",
    [userId, week, ids],
  );
}

/** Gives a counselor the demo students. */
export async function addDemoStudents(db: Queryable, userId: number) {
  await db.query(
    `INSERT INTO students (user_id, id, record)
     SELECT $1, student->>'id', student FROM jsonb_array_elements($2::jsonb) AS student`,
    [userId, JSON.stringify(demoStudents)],
  );
}

/** Hands a guest's students and reviews to the account they created. */
export async function moveCaseload(db: Queryable, fromId: number, toId: number) {
  await db.query(
    `INSERT INTO students (user_id, id, record, saved_on, version, previous_record, previous_saved_on)
     SELECT $2, id, record, saved_on, version, previous_record, previous_saved_on FROM students WHERE user_id = $1`,
    [fromId, toId],
  );
  await db.query("INSERT INTO reviews (user_id, week, student_id) SELECT $2, week, student_id FROM reviews WHERE user_id = $1", [fromId, toId]);
  await db.query("DELETE FROM users WHERE id = $1 AND email IS NULL", [fromId]);
}

/** Back to the original demo students, with nobody reviewed. */
export async function resetCaseload(userId: number) {
  await getDb().transaction(async (tx) => {
    // Their reviews go with them.
    await tx.query("DELETE FROM students WHERE user_id = $1", [userId]);
    await addDemoStudents(tx, userId);
  });
}
