"use client";

import { useState } from "react";
import { AddStudentButton } from "@/components/AddStudentButton";
import { cardStyle } from "@/components/buttonStyles";
import { Intro } from "@/components/HowItWorks";
import { LoadError } from "@/components/LoadError";
import { Loading } from "@/components/Loading";
import { Message } from "@/components/Message";
import { PageTitle } from "@/components/PageTitle";
import { getUpcoming, GROUP_LABELS, type CaseloadEntry } from "@/logic/caseload";
import { setReviewed } from "@/store/caseloadStore";
import { useShowIntro } from "@/store/intro";
import { useCaseload } from "@/store/useCaseload";
import { useNow } from "@/store/useNow";
import { GroupTabs, type Filter } from "./GroupTabs";
import { NextSevenDays } from "./NextSevenDays";
import { NextUp } from "./NextUp";
import { StageList } from "./StageList";
import { StudentList } from "./StudentList";

const FILTER_LABELS: Record<Filter, string> = { ...GROUP_LABELS, issues: "Record problems" };
/** Says in plain words why a student is in each group. */
const FILTER_MEANINGS: Record<Filter, string> = {
  now: "An interview or deadline is days away, or several problems have added up.",
  week: "Something has slipped, but nothing will be lost in the next few days.",
  track: "Nothing pressing. A quick look is enough.",
  issues: "Details in their record are missing, out of date or don't agree.",
};
const FILTERS = Object.keys(FILTER_LABELS) as Filter[];

function matches(entry: CaseloadEntry, filter: Filter): boolean {
  return filter === "issues" ? entry.issues.length > 0 : entry.priority.group === filter;
}

/** The page's title is its answer: how many students need the counselor now. */
function headline(urgent: number): string {
  if (urgent === 0) return "Nobody needs urgent attention";
  return urgent === 1 ? "1 student needs attention now" : `${urgent} students need attention now`;
}

export function Overview() {
  const now = useNow();
  return now ? <OverviewContent now={now} /> : <Loading />;
}

function OverviewContent({ now }: { now: Date }) {
  const [filter, setFilter] = useState<Filter>("now");
  const { status, error, caseload, reviewed, retry } = useCaseload(now);
  const showIntro = useShowIntro();
  if (status === "loading") return <Loading />;
  if (status === "error") return <LoadError error={error} onRetry={retry} />;
  if (caseload.length === 0) {
    return (
      <main className="flex flex-1">
        <Message title="No students yet" text="Add your first student to see who needs you each week."><AddStudentButton isPrimary /></Message>
      </main>
    );
  }

  const inGroup = (f: Filter) => caseload.filter((e) => matches(e, f));
  const done = caseload.filter((e) => reviewed.has(e.student.id)).length;
  const toCheckIn = inGroup("week").length;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-3 pt-8 pb-6 md:px-6">
      {showIntro && <Intro />}
      <PageTitle title={headline(inGroup("now").length)} actions={<AddStudentButton />}>
        <p>{toCheckIn === 0 ? "No check-ins due this week" : `${toCheckIn} more to check in with this week`}</p>
      </PageTitle>

      {/* What to do next comes first on a phone, and sits beside the list on a wide screen. */}
      <div className="mt-5 grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:grid-rows-[auto_1fr]">
        <div className="xl:col-start-2">
          <NextUp next={caseload.find((e) => !reviewed.has(e.student.id))} done={done} total={caseload.length} />
        </div>
        <section aria-label="Students to review" className={`${cardStyle} xl:col-start-1 xl:row-span-2 xl:row-start-1`}>
          <GroupTabs
            tabs={FILTERS.map((f) => ({ filter: f, label: FILTER_LABELS[f], count: inGroup(f).length }))}
            selected={filter}
            onSelect={setFilter}
          />
          <p className="mt-3 text-soft">{FILTER_MEANINGS[filter]} <span className="md:hidden">Tap a circle once you&apos;ve reviewed someone.</span></p>
          <StudentList
            title={FILTER_LABELS[filter]}
            entries={inGroup(filter)}
            showIssues={filter === "issues"}
            reviewed={reviewed}
            onToggleReviewed={(id) => setReviewed([id], !reviewed.has(id))}
            today={now}
          />
        </section>
        <div className="grid items-start gap-4 md:max-xl:grid-cols-2 xl:col-start-2">
          <NextSevenDays events={getUpcoming(caseload, 7)} today={now} />
          <StageList caseload={caseload} />
        </div>
      </div>
    </main>
  );
}
