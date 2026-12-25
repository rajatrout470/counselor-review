"use client";

import { useMemo, useState } from "react";
import { buildCaseload, getUpcoming, GROUP_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { formatDay } from "@/logic/dates";
import { useNow } from "@/store/useNow";
import { useReviewed } from "@/store/useReviewed";
import { useStudents } from "@/store/useStudents";
import { GroupMenu, GroupTiles, type Filter, type Tile } from "./GroupTiles";
import { NextSevenDays } from "./NextSevenDays";
import { ReviewProgress } from "./ReviewProgress";
import { StageChart } from "./StageChart";
import { StudentList } from "./StudentList";

const FILTER_LABELS: Record<Filter, string> = { ...GROUP_LABELS, issues: "Record problems" };
const FILTERS = Object.keys(FILTER_LABELS) as Filter[];

function matches(entry: CaseloadEntry, filter: Filter): boolean {
  return filter === "issues" ? entry.issues.length > 0 : entry.priority.group === filter;
}

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

function summary(caseload: CaseloadEntry[]): string {
  const urgent = caseload.filter((e) => e.priority.group === "now");
  if (urgent.length === 0) return "Nobody needs urgent attention.";
  const verb = urgent.length === 1 ? "student needs" : "students need";
  return `${urgent.length} ${verb} attention now, starting with ${urgent[0].student.name}.`;
}

export function Overview() {
  const now = useNow();
  if (now === null) {
    return <p role="status" className="px-4 py-10 text-muted md:px-7">Loading your students…</p>;
  }
  return <OverviewContent now={now} />;
}

function OverviewContent({ now }: { now: Date }) {
  const [filter, setFilter] = useState<Filter>("now");
  const { reviewed, setReviewed } = useReviewed(now);
  const { students } = useStudents(now);
  const caseload = useMemo(() => buildCaseload(students, now), [students, now]);

  const tiles: Tile[] = FILTERS.map((f) => {
    const entries = caseload.filter((e) => matches(e, f));
    const done = entries.filter((e) => reviewed.has(e.student.id)).length;
    return {
      filter: f,
      label: FILTER_LABELS[f],
      count: entries.length,
      note: f === "issues" ? "Missing or conflicting" : `${done} reviewed`,
    };
  });

  return (
    <>
      <header className="flex items-center justify-between px-4 pt-5 pb-3 md:px-7">
        <p className="text-xl font-semibold tracking-[-0.02em]">Caseload</p>
        <p className="text-muted">{formatDay(0, now)}</p>
      </header>

      <main className="mx-auto flex max-w-[1536px] flex-col gap-5 px-4 pb-8 md:px-7">
        <div className="py-2">
          <h1 className="text-[46px] leading-[1.1] font-medium tracking-[-0.035em] max-md:text-[32px]">
            {greeting(now.getHours())}, Priya
          </h1>
          <p className="mt-2 text-[17px] text-muted">{summary(caseload)}</p>
        </div>

        <div className="grid gap-5 max-md:order-1 md:grid-cols-2 xl:grid-cols-[1fr_1.08fr_1.08fr]">
          <ReviewProgress
            reviewed={caseload.filter((e) => reviewed.has(e.student.id)).length}
            total={caseload.length}
            nextName={caseload.find((e) => !reviewed.has(e.student.id))?.student.name}
          />
          <GroupTiles tiles={tiles} selected={filter} onSelect={setFilter} />
          <StageChart caseload={caseload} />
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[1fr_2.2fr]">
          <div className="flex flex-col gap-3 xl:order-1">
            <GroupMenu tiles={tiles} selected={filter} onSelect={setFilter} />
            <StudentList
              title={FILTER_LABELS[filter]}
              entries={caseload.filter((e) => matches(e, filter))}
              showIssues={filter === "issues"}
              reviewed={reviewed}
              onToggleReviewed={(id) => setReviewed([id], !reviewed.has(id))}
              today={now}
            />
          </div>
          <NextSevenDays events={getUpcoming(caseload, 7)} today={now} />
        </div>
      </main>
    </>
  );
}
