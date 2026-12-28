# Counselor Review

A weekly review tool for medical school admissions counselors. It shows where every student stands and who needs attention first.

**Try it: https://counselor-review-mg2e.vercel.app** (no login needed)

Every visitor gets their own copy of 35 fictional students, so change anything you like.

## How it works

A counselor has about 20 minutes a week for 30 to 40 students, so the app does the sorting:

1. **Overview** says how many students need attention now, and why.
2. **Review** goes through them in order. Each problem has a button that fixes it, "Mark reviewed" ticks the student off (press it again to undo), and "Next student" moves on.
3. **Application**, a tab beside each student, holds their essays and activities and shows what is left before they can submit.
4. **Students** finds anyone by name, school or stage.

First-time visitors see these steps on the Overview. They stay available under "How it works" in the account menu, with the application terms explained.

### Who comes first

Each student gets points for these reasons ([src/logic/priority.ts](src/logic/priority.ts)):

| Reason | Points |
| --- | --- |
| Interview within 7 days and no prep session | 60 |
| Open deadline within 7 days | 60 |
| Overdue task, counting only the latest one | 20, plus 1 per day late up to 15 |
| No contact for 21 days | 15 |
| No session booked | 10 |
| Something missing or wrong in the record | 10 |

50 points or more is "Needs attention now", and 20 or more is "Check in this week".

### Design decisions

- **What can't be recovered comes first.** A missed interview is gone, while a late task can still be done.
- **Reasons, not scores.** The counselor sees "Interview in 3 days, no prep session", never the number, so they can disagree with it.
- **Messy records are flagged, not guessed at.** If two MCAT scores disagree, the counselor picks the right one.
- **Every screen says what to do.** Each group explains itself in one line, every problem has its button beside it, and labels name the result: "3 things left before Owen can submit".
- **What to do, then what to know.** Both student tabs open with one tinted panel holding what needs doing. Dates, tasks and notes follow, and background on the student sits to the side.
- **Nothing is hard to take back.** Every change to a student can be undone from the message that confirms it, except deleting the student. A review can be taken back from the same message, the student's page or the Overview.
- **Applications stay out of the weekly ranking.** They need longer than a quick review, so they have their own tab. "Ask" turns a gap into a task, and tasks do count.

### Application limits

MD and MD/PhD students follow AMCAS: a 5,300-character personal statement, up to 15 activities of 700 characters, and up to 3 most meaningful ones with 1,325 more. MD/PhD adds essays of 3,000 and 10,000 characters. DO students follow AACOMAS: the same statement length, any number of activities and no most meaningful ones. Published guides disagree on its activity length, so the app uses the shortest, 600. The rules are in [src/logic/application.ts](src/logic/application.ts).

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

Everyone starts with the demo students, and "Reset demo data" in the account menu brings them back.

`npm run db:import` copies accounts and students from `data/caseload.db`, the SQLite file the app used before. It only works while the new database is empty.

## Accounts

Nobody has to sign in. A first visit starts a guest with their own copy of the demo students, tied to a cookie that lasts 30 days. Guests nobody can return to are deleted when the next one starts.

An account is for coming back later or from another device. Signing up as a guest keeps the changes made so far. Each counselor sees only their own students, and anyone who can reach the site can sign up.

Passwords are stored as scrypt hashes. Signing in lasts 30 days. Ten wrong passwords in a row lock that email for 15 minutes. There is no email service, so a forgotten password can't be reset from the site.

Serve the site over HTTPS anywhere but your own computer. The host must pass on the `x-forwarded-proto` header if it handles HTTPS itself.

## Design

Every screen is built from one set of parts, so the same thing always looks and behaves the same.

| Layer | Where | What it holds |
|---|---|---|
| Tokens | `src/app/globals.css` | Colours for light and dark, four text sizes, three corners, one shadow, one control height |
| Components | `src/components/ui` | `Button`, `Field` (inputs, selects, checkboxes), `Heading`, `Section`, `Dialog`, `Progress`, `Icon` and more |
| Shared styles | `src/components/ui/styles.ts` | Pages, cards, menus, list links and tables |

Screens use these instead of plain `<button>`, `<input>` or `<select>` tags, raw colours or other text sizes. `npm run lint` fails if they don't.

- Buttons and fields are 40px tall with a mouse and 44px with a finger. Text comes in two weights and icons in one size.
- One white card per job, on a flat ground. Inside a card, use hairlines and space, not more boxes.
- Sage green marks where you are and what you can act on. Red is for late or wrong. Coloured dots show a student's status, and only in lists that mix statuses or head a group.
- Each thing is done in one place. What is in the list of things to do is not repeated, or ticked off, further down the page.
- One main button per screen, for what the counselor came to do.
- Use words before icons, and only show numbers the app really has.

## API

Every route except the first four needs a session, as a guest or an account. Student and review routes, except delete, also need `?today=2026-12-28`, the counselor's own date. Days in a record are relative to it: 0 is today, 3 is in three days. Changes to a student return the updated student, and errors return `{ "error": "..." }`.

| Method and route | What it does | Body |
| --- | --- | --- |
| `POST /api/guest` | Start as a guest | |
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
| `POST /api/students/[id]/essays` | Add an essay | `title`, `limit`, `status`, `text`, `feedback` |
| `PUT`, `DELETE /api/students/[id]/essays/[itemId]` | Replace or delete an essay | Same as adding |
| `POST /api/students/[id]/activities` | Add an activity | `type`, `name`, `organization`, `hours`, `description`, `isMeaningful`, `whyMeaningful` |
| `PUT`, `DELETE /api/students/[id]/activities/[itemId]` | Replace or delete an activity | Same as adding |
| `POST /api/students/[id]/activities/from-record` | Start the list from the student's record | |
| `POST /api/students/[id]/undo` | Undo the last change | `version` |
| `GET /api/reviews` | IDs reviewed this week | |
| `PATCH /api/reviews` | Mark students reviewed or not | `studentIds`, `reviewed` |
| `POST /api/reset` | Bring back the demo students | |
