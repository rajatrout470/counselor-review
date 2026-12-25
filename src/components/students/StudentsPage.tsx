"use client";

import Link from "next/link";
import { useState } from "react";
import { AddStudentButton } from "@/components/AddStudentButton";
import { Avatar } from "@/components/Avatar";
import { buttonStyles, fieldStyle } from "@/components/buttonStyles";
import { GroupDot } from "@/components/GroupDot";
import { LoadError } from "@/components/LoadError";
import { Loading } from "@/components/Loading";
import type { Stage } from "@/data/types";
import { GROUP_LABELS, matchesSearch, STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { formatDay } from "@/logic/dates";
import { useCaseload } from "@/store/useCaseload";
import { useNow } from "@/store/useNow";

type Sort = "name" | "urgency" | "session";

const HEADER_CELL = "bg-inset px-3 py-2.5 font-normal";
const CELL = "border-t border-line px-3 py-2";

function nextSessionDay({ student }: CaseloadEntry): number {
  return student.sessions.find((s) => s.day >= 0)?.day ?? Infinity;
}

function sortBy(entries: CaseloadEntry[], sort: Sort): CaseloadEntry[] {
  if (sort === "urgency") return entries; // The caseload already comes this way.
  return [...entries].sort((a, b) => {
    const dayA = nextSessionDay(a);
    const dayB = nextSessionDay(b);
    if (sort === "session" && dayA !== dayB) return dayA < dayB ? -1 : 1;
    return a.student.name.localeCompare(b.student.name);
  });
}

export function StudentsPage() {
  const now = useNow();
  return now ? <Directory now={now} /> : <Loading />;
}

/** Everyone on file, to look someone up rather than work through a review. */
function Directory({ now }: { now: Date }) {
  const { status, error, caseload, retry } = useCaseload(now);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "all">("all");
  const [sort, setSort] = useState<Sort>("name");

  if (status === "loading") return <Loading />;
  if (status === "error") return <LoadError error={error} onRetry={retry} />;

  const matching = caseload.filter(
    ({ student }) =>
      (stage === "all" || student.stage === stage) &&
      matchesSearch(`${student.name} ${student.profile.school}`, query),
  );
  const entries = sortBy(matching, sort);

  return (
    <main className="mx-auto flex w-full max-w-[1536px] flex-col gap-5 px-4 pb-8 md:px-7">
      <div className="flex flex-wrap items-end justify-between gap-4 py-2">
        <div>
          <h1 className="text-[46px] leading-[1.1] font-medium tracking-[-0.035em] max-md:text-[32px]">Students</h1>
          <p aria-live="polite" className="mt-2 text-[17px] text-muted">
            {entries.length === caseload.length ? `${caseload.length} on your caseload` : `${entries.length} of ${caseload.length} shown`}
          </p>
        </div>
        <AddStudentButton />
      </div>

      <section aria-label="All students" className="rounded-panel bg-white p-6 max-md:px-4">
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="flex-[3_1_260px]">
            <input type="search" aria-label="Find by name or school" placeholder="Find by name or school" value={query} onChange={(e) => setQuery(e.target.value)} className={fieldStyle} />
          </div>
          <div className="flex-[1_1_140px]">
            <select aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value as Stage | "all")} className={fieldStyle}>
              <option value="all">All stages</option>
              {Object.entries(STAGE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="flex-[1_1_140px]">
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={fieldStyle}>
              <option value="name">Name A to Z</option>
              <option value="urgency">Most urgent first</option>
              <option value="session">Next session first</option>
            </select>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="py-8 text-center">
            <p>{caseload.length === 0 ? "No students yet. Add your first one." : "No students match."}</p>
            {caseload.length > 0 && (
              <button type="button" className={buttonStyles.quiet} onClick={() => { setQuery(""); setStage("all"); }}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <table className="w-full border-separate border-spacing-0 text-left">
            <thead className="text-sm text-muted max-md:sr-only">
              <tr>
                <th scope="col" className={`${HEADER_CELL} rounded-l-[14px]`}>Student</th>
                <th scope="col" className={HEADER_CELL}>Status</th>
                <th scope="col" className={`${HEADER_CELL} max-md:hidden`}>Stage</th>
                <th scope="col" className={`${HEADER_CELL} max-lg:hidden`}>Applying</th>
                <th scope="col" className={`${HEADER_CELL} rounded-r-[14px] max-md:hidden`}>Next session</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const { student, priority } = entry;
                const day = nextSessionDay(entry);
                return (
                  <tr key={student.id} className="relative hover:bg-inset">
                    <th scope="row" className={`${CELL} font-medium max-md:px-0`}>
                      {/* The link covers the row, so anywhere on it can be clicked. */}
                      <Link href={`/review/${student.id}`} className="flex min-h-11 items-center gap-3 after:absolute after:inset-0">
                        <Avatar name={student.name} />
                        <span className="min-w-0">
                          {student.name}
                          <span className="block text-[15px] font-normal text-muted">{student.profile.school || "School not recorded"}</span>
                        </span>
                      </Link>
                    </th>
                    <td className={`${CELL} max-md:px-0 max-md:text-[15px]`}>
                      <span className="flex items-center gap-2.5"><GroupDot group={priority.group} />{GROUP_LABELS[priority.group]}</span>
                    </td>
                    <td className={`${CELL} text-soft max-md:hidden`}>{STAGE_LABELS[student.stage]}</td>
                    <td className={`${CELL} text-soft max-lg:hidden`}>{student.goals.degree}, {student.goals.cycle}</td>
                    <td className={`${CELL} whitespace-nowrap text-soft max-md:hidden`}>{day === Infinity ? "None" : formatDay(day, now)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
