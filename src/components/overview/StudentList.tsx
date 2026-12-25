import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { GroupDot } from "@/components/GroupDot";
import { STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { formatDay } from "@/logic/dates";

interface Props {
  title: string;
  entries: CaseloadEntry[];
  /** Show each student's record problem instead of their most urgent reason. */
  showIssues: boolean;
  reviewed: ReadonlySet<string>;
  onToggleReviewed: (id: string) => void;
  today: Date;
}

const HEADER_CELL = "bg-inset px-3 py-2.5 font-normal";
const CELL = "border-t border-line px-3 py-2";

/** Joins extra reasons into one line: "No contact in 30 days, no session booked". */
function joinReasons(reasons: string[]): string {
  return reasons
    .map((text, i) => (i === 0 ? text : text.charAt(0).toLowerCase() + text.slice(1)))
    .join(", ");
}

export function StudentList({ title, entries, showIssues, reviewed, onToggleReviewed, today }: Props) {
  const rows = entries.map(({ student, priority, issues }) => {
    const reasons = showIssues ? issues.map((i) => i.title) : priority.reasons.map((r) => r.text);
    const nextSession = student.sessions.find((s) => s.day >= 0);
    return {
      id: student.id,
      name: student.name,
      stage: STAGE_LABELS[student.stage],
      group: priority.group,
      why: reasons[0] ?? "Nothing needs action",
      also: joinReasons(reasons.slice(1)),
      nextSession: nextSession ? formatDay(nextSession.day, today) : "None",
      isReviewed: reviewed.has(student.id),
    };
  });

  const checkbox = (row: (typeof rows)[number]) => (
    <input
      type="checkbox"
      aria-label={`${row.name} reviewed`}
      checked={row.isReviewed}
      onChange={() => onToggleReviewed(row.id)}
      className="size-[22px] cursor-pointer accent-ink"
    />
  );

  const why = (row: (typeof rows)[number]) => (
    <span className="flex items-baseline gap-2.5">
      <GroupDot group={row.group} />
      <span>
        {row.why}
        {row.also && <span className="block text-[15px] text-muted">{row.also}</span>}
      </span>
    </span>
  );

  return (
    <section className="rounded-panel bg-white p-6 max-md:px-4">
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <h2 className="text-[22px] font-medium tracking-[-0.02em]">{title}</h2>
        <span className="text-[15px] text-muted max-md:hidden">Most urgent first</span>
      </div>

      {rows.length === 0 && <p className="border-t border-line py-6 text-center text-muted">No students in this group.</p>}

      <table className="w-full border-separate border-spacing-0 text-left max-md:hidden" hidden={rows.length === 0}>
        <thead className="text-sm text-muted">
          <tr>
            <th scope="col" className={`${HEADER_CELL} w-[10%] rounded-l-[14px]`}>Reviewed</th>
            <th scope="col" className={`${HEADER_CELL} w-[24%]`}>Student</th>
            <th scope="col" className={HEADER_CELL}>Why</th>
            <th scope="col" className={`${HEADER_CELL} w-[14%]`}>Stage</th>
            <th scope="col" className={`${HEADER_CELL} w-[15%] rounded-r-[14px] whitespace-nowrap`}>Next session</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-inset">
              <td className={CELL}>
                <label className="flex min-h-11 cursor-pointer items-center">{checkbox(row)}</label>
              </td>
              <th scope="row" className={`${CELL} font-medium`}>
                <Link href={`/review/${row.id}`} className="flex min-h-11 items-center gap-3 underline-offset-4 hover:underline">
                  <Avatar name={row.name} />
                  {row.name}
                </Link>
              </th>
              <td className={CELL}>{why(row)}</td>
              <td className={`${CELL} text-soft`}>{row.stage}</td>
              <td className={`${CELL} whitespace-nowrap text-soft`}>{row.nextSession}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="md:hidden">
        {rows.map((row) => (
          <li key={row.id} className="border-t border-line">
            <div className="flex">
              <label className="flex-none cursor-pointer py-3.5 pr-3.5">{checkbox(row)}</label>
              <Link href={`/review/${row.id}`} className="min-w-0 flex-1 py-3">
                <span className="flex justify-between gap-3">
                  <span className="font-medium">{row.name}</span>
                  <span className="text-sm text-muted">{row.stage}</span>
                </span>
                {why(row)}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
