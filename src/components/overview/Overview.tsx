"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { AddStudentButton } from "@/components/AddStudentButton";
import { DialogForm } from "@/components/DialogForm";
import { LoadError } from "@/components/LoadError";
import { Loading } from "@/components/Loading";
import { getUpcoming, GROUP_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { resetDemo, setReviewed } from "@/store/caseloadStore";
import { showToast } from "@/store/toast";
import { useCaseload } from "@/store/useCaseload";
import { useNow } from "@/store/useNow";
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
  return now ? <OverviewContent now={now} /> : <Loading />;
}

function OverviewContent({ now }: { now: Date }) {
  const [filter, setFilter] = useState<Filter>("now");
  const [isResetting, setIsResetting] = useState(false);
  const { status, error, account, caseload, reviewed, retry } = useCaseload(now);
  if (status === "loading") return <Loading />;
  if (status === "error") return <LoadError error={error} onRetry={retry} />;

  const next = caseload.find((e) => !reviewed.has(e.student.id));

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
    <main className="mx-auto flex w-full max-w-[1536px] flex-col gap-5 px-4 pb-8 md:px-7">
      <div className="flex flex-wrap items-end justify-between gap-4 py-2">
        <div>
        <h1 className="text-[46px] leading-[1.1] font-medium tracking-[-0.035em] max-md:text-[32px]">
          {greeting(now.getHours())}, {account?.name.split(" ")[0]}
        </h1>
        <p className="mt-2 text-[17px] text-muted">{summary(caseload)}</p>
        </div>
        <AddStudentButton />
      </div>

      <div className="grid gap-5 max-md:order-1 md:grid-cols-2 xl:grid-cols-[1fr_1.08fr_1.08fr]">
        <ReviewProgress
          reviewed={caseload.filter((e) => reviewed.has(e.student.id)).length}
          total={caseload.length}
          next={next?.student}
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
      <p className="text-[15px] text-muted max-md:order-2">
        All students are fictional. Changes are saved to your account.{" "}
        <button type="button" className={buttonStyles.quiet} onClick={() => setIsResetting(true)}>Reset demo data</button>
      </p>
      {isResetting && (
        <DialogForm
          title="Reset demo data?"
          submitLabel="Reset everything"
          isDanger
          onSubmit={async () => {
            await resetDemo();
            showToast({ message: "Demo data reset." });
          }}
          onClose={() => setIsResetting(false)}
        >
          <p>This undoes every change, removes students you added and brings back the original ones.</p>
        </DialogForm>
      )}
    </main>
  );
}
