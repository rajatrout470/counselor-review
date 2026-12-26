"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AddStudentButton } from "@/components/AddStudentButton";
import { buttonStyles, cardStyle, fieldStyle, selectStyle } from "@/components/buttonStyles";
import { GroupDot } from "@/components/GroupDot";
import { LoadError } from "@/components/LoadError";
import { Loading } from "@/components/Loading";
import { PageTitle } from "@/components/PageTitle";
import { cellStyle, headerCellStyle, rowLinkStyle, rowStyle, tableStyle } from "@/components/tableStyles";
import type { Stage } from "@/data/types";
import { GROUP_LABELS, matchesSearch, STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { formatDay } from "@/logic/dates";
import { useCaseload } from "@/store/useCaseload";
import { useNow } from "@/store/useNow";

type Sort = "name" | "urgency" | "session";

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
  // Kept in the address, so Overview can link to one stage and Back works.
  const router = useRouter();
  const stageParam = useSearchParams().get("stage") ?? "";
  const stage = Object.hasOwn(STAGE_LABELS, stageParam) ? (stageParam as Stage) : "all";
  const [sort, setSort] = useState<Sort>("name");

  function setStage(chosen: string) {
    router.replace(chosen === "all" ? "/students" : `/students?stage=${chosen}`, { scroll: false });
  }

  if (status === "loading") return <Loading />;
  if (status === "error") return <LoadError error={error} onRetry={retry} />;

  const matching = caseload.filter(
    ({ student }) =>
      (stage === "all" || student.stage === stage) &&
      matchesSearch(`${student.name} ${student.profile.school}`, query),
  );
  const entries = sortBy(matching, sort);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-3 pt-8 pb-6 md:px-6">
      <PageTitle title="Students" actions={<AddStudentButton isPrimary />}>
        <p aria-live="polite">
          {entries.length === caseload.length ? `${caseload.length} on your caseload` : `${entries.length} of ${caseload.length} shown`}
        </p>
      </PageTitle>

      <section aria-label="All students" className={`${cardStyle} mt-5`}>
      <div className="mb-3 grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(0,320px)_160px_190px]">
        <input type="search" aria-label="Find by name or school" placeholder="Find by name or school" value={query} onChange={(e) => setQuery(e.target.value)} className={`${fieldStyle} max-md:col-span-2`} />
        <select aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value)} className={selectStyle}>
          <option value="all">All stages</option>
          {Object.entries(STAGE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectStyle}>
          <option value="name">Name A to Z</option>
          <option value="urgency">Most urgent first</option>
          <option value="session">Next session first</option>
        </select>
      </div>

      {entries.length === 0 ? (
        <div className="border-t border-line py-8">
          <p>{caseload.length === 0 ? "No students yet. Add your first one." : "No students match."}</p>
          {caseload.length > 0 && (
            <button type="button" className={buttonStyles.quiet} onClick={() => { setQuery(""); setStage("all"); }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <table className={tableStyle}>
          <thead className="max-md:sr-only">
            <tr>
              <th scope="col" className={headerCellStyle}>Student</th>
              <th scope="col" className={headerCellStyle}>Status</th>
              <th scope="col" className={`${headerCellStyle} max-md:hidden`}>Stage</th>
              <th scope="col" className={`${headerCellStyle} max-xl:hidden`}>Applying</th>
              <th scope="col" className={`${headerCellStyle} max-md:hidden`}>Next session</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const { student, priority } = entry;
              const day = nextSessionDay(entry);
              return (
                <tr key={student.id} className={rowStyle}>
                  <th scope="row" className={`${cellStyle} font-normal`}>
                    <Link href={`/review/${student.id}`} className={rowLinkStyle}>{student.name}</Link>
                    <span className="block text-meta text-muted">{student.profile.school || "School not recorded"}</span>
                  </th>
                  <td className={cellStyle}>
                    <span className="flex items-baseline gap-2"><GroupDot group={priority.group} />{GROUP_LABELS[priority.group]}</span>
                  </td>
                  <td className={`${cellStyle} text-soft max-md:hidden`}>{STAGE_LABELS[student.stage]}</td>
                  <td className={`${cellStyle} text-soft max-xl:hidden`}>{student.goals.degree}, {student.goals.cycle}</td>
                  <td className={`${cellStyle} whitespace-nowrap text-soft max-md:hidden`}>{day === Infinity ? "None" : formatDay(day, now)}</td>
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
