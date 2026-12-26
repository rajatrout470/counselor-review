# Counselor Review

A weekly review tool for medical school admissions counselors. It shows where every student stands and who needs attention first.

All student records are fictional.

## Run it locally

1. Create a project at [neon.com](https://neon.com) and copy its connection string, which starts with `postgresql://`.
2. Copy `.env.example` to `.env.local` and paste the connection string into it.
3. Run:

```bash
npm install
npm run db:setup
npm run dev
```

Then open http://localhost:3000.

## How data is saved

Changes are saved in Postgres, hosted by [Neon](https://neon.com). Any other Postgres works too. The app connects with `DATABASE_URL`, which is a password: keep it out of Git, and set it in your host's settings when you deploy.

The tables are in [src/server/schema.sql](src/server/schema.sql). `npm run db:setup` creates them and is safe to run again. Tests use a Postgres that runs inside the test, so they never touch your database.

Each new account starts with the demo students, and "Reset demo data" in the account menu brings them back.

`npm run db:import` copies accounts and students from `data/caseload.db`, the SQLite file the app used before. It only works while the new database is empty.

## Accounts

Counselors sign up with an email and password, and each one sees only their own students. Anyone who can reach the site can sign up.

Passwords are stored as scrypt hashes. Signing in lasts 30 days. Ten wrong passwords in a row lock that email for 15 minutes. There is no email service, so a forgotten password can't be reset from the site.

Serve the site over HTTPS anywhere but your own computer. The host must pass on the `x-forwarded-proto` header if it handles HTTPS itself.

## Design

Colours, text sizes, corners and the one shadow are named in `src/app/globals.css`, with a light and a dark value for each colour. Buttons, fields and tables share the classes in `src/components/buttonStyles.ts` and `tableStyles.ts`. Use those names instead of raw values.

- One white card per job, on a flat ground. Inside a card, use hairlines and space, not more boxes.
- Sage green marks where you are and what you can act on. Red is for late or wrong. Coloured dots show a student's status, and only in lists that mix statuses or head a group.
- One main button per screen, for what the counselor came to do.
- Use words before icons, and only show numbers the app really has.

## API

Every route except sign-up, sign-in and sign-out needs you to be signed in. Student and review routes, except delete, also need `?today=2026-12-28`, the counselor's own date. Days in a record are relative to it: 0 is today, 3 is in three days. Changes to a student return the updated student, and errors return `{ "error": "..." }`.

| Method and route | What it does | Body |
| --- | --- | --- |
| `POST /api/signup` | Create an account and sign in | `name`, `email`, `password` |
| `POST /api/login` | Sign in | `email`, `password` |
| `POST /api/logout` | Sign out | |
| `GET /api/me` | The signed-in counselor | |
| `GET /api/students` | List every student | |
| `POST /api/students` | Add a student | `name`, `stage`, `degree`, `cycle`, `reapplicant`, and optional details |
| `GET /api/students/[id]` | Get one student | |
| `PUT /api/students/[id]` | Replace the basic details | Same as adding, without `gpa` and `graduation` |
| `DELETE /api/students/[id]` | Delete a student | |
| `PATCH /api/students/[id]/record` | Correct one field, such as `gpa` | `field`, `value` |
| `POST /api/students/[id]/sessions` | Book a session | `day`, `time`, `topic` |
| `POST /api/students/[id]/log` | Log a check-in or note | `kind`, `text` |
| `POST /api/students/[id]/interviews` | Add an interview | `school`, `day` |
| `POST /api/students/[id]/tasks` | Add a task | `title`, `day` |
| `PATCH /api/students/[id]/tasks/[itemId]` | Mark a task done or reopen it | `done` |
| `POST /api/students/[id]/deadlines` | Add a deadline | `title`, `day` |
| `PATCH /api/students/[id]/deadlines/[itemId]` | Mark a deadline done or reopen it | `done` |
| `POST /api/students/[id]/undo` | Undo the last change | `version` |
| `GET /api/reviews` | IDs reviewed this week | |
| `PATCH /api/reviews` | Mark students reviewed or not | `studentIds`, `reviewed` |
| `POST /api/reset` | Bring back the demo students | |
