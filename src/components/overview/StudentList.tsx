import Link from "next/link";
import { checkboxStyle } from "@/components/buttonStyles";
import { cellStyle, headerCellStyle, rowLinkStyle, rowStyle, tableStyle } from "@/components/tableStyles";
import { STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { formatDay } from "@/logic/dates";

interface Props {
  /** Names the table for screen readers. */
  title: string;
  entries: CaseloadEntry[];
  /** Show each student's record problem instead of their most urgent reason. */
  showIssues: boolean;
  reviewed: ReadonlySet<string>;
  onToggleReviewed: (id: string) => void;
  today: Date;
}

/** Joins extra reasons into one line: "No contact in 30 days, no session booked". */
function joinReasons(reasons: string[]): string {
  return reasons
    .map((text, i) => (i === 0 ? text : text.charAt(0).toLowerCase() + text.slice(1)))
    .join(", ");
}

/** Most urgent first. */
export function StudentList({ title, entries, showIssues, reviewed, onToggleReviewed, today }: Props) {
  if (entries.length === 0) return <p className="px-1 py-8 text-muted">No students in this group.</p>;

  return (
    <table className={`${tableStyle} mt-2`}>
      <caption className="sr-only">{title}, most urgent first</caption>
      <thead className="max-md:sr-only">
        <tr>
          <th scope="col" className={`${headerCellStyle} w-px`}>Reviewed</th>
          <th scope="col" className={`${headerCellStyle} md:w-[24%]`}>Student</th>
          <th scope="col" className={headerCellStyle}>{showIssues ? "Problem" : "Why"}</th>
          <th scope="col" className={`${headerCellStyle} w-px`}>Stage</th>
          <th scope="col" className={`${headerCellStyle} w-px`}>Next session</th>
        </tr>
      </thead>
      <tbody>
        {entries.map(({ student, priority, issues }) => {
          const reasons = showIssues ? issues.map((i) => i.title) : priority.reasons.map((r) => r.text);
          const nextSession = student.sessions.find((s) => s.day >= 0);
          const isReviewed = reviewed.has(student.id);
          const why = (
            <>
              {reasons[0] ?? "Nothing needs action"}
              {reasons.length > 1 && <span className="block text-meta text-muted">{joinReasons(reasons.slice(1))}</span>}
            </>
          );
          return (
            <tr key={student.id} className={rowStyle}>
              <td className={`${cellStyle} w-px pr-0!`}>
                {/* Sits above the link that covers the row, with room to hit it. */}
                <label className="relative z-1 -my-3 flex cursor-pointer py-3.5 pr-4">
                  <input
                    type="checkbox"
                    aria-label={`${student.name} reviewed`}
                    checked={isReviewed}
                    onChange={() => onToggleReviewed(student.id)}
                    className={checkboxStyle}
                  />
                </label>
              </td>
              <th scope="row" className={`${cellStyle} font-normal max-md:w-full max-md:pr-0`}>
                <span className="flex justify-between gap-3">
                  <Link href={`/review/${student.id}`} className={`${rowLinkStyle} ${isReviewed ? "text-muted" : ""}`}>{student.name}</Link>
                  <span className="text-meta text-muted md:hidden">{STAGE_LABELS[student.stage]}</span>
                </span>
                <span className="block text-soft md:hidden">{why}</span>
              </th>
              <td className={`${cellStyle} max-md:hidden`}>{why}</td>
              <td className={`${cellStyle} whitespace-nowrap text-soft max-md:hidden`}>{STAGE_LABELS[student.stage]}</td>
              <td className={`${cellStyle} whitespace-nowrap text-soft max-md:hidden`}>{nextSession ? formatDay(nextSession.day, today) : "None"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
