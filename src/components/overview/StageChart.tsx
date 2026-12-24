import type { Stage } from "@/data/types";
import { STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";

const STAGES = Object.keys(STAGE_LABELS) as Stage[];
const PIXELS_PER_STUDENT = 15;

export function StageChart({ caseload }: { caseload: CaseloadEntry[] }) {
  return (
    <section className="flex flex-col gap-4 rounded-panel bg-white p-6 md:max-xl:col-span-2">
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
        <h2 className="text-[17px] font-medium">Students by stage</h2>
        <div aria-hidden="true" className="flex gap-3.5 text-sm text-soft">
          <span className="flex items-center gap-1.5">
            <span className="stripes-lime size-3 rounded" /> Flagged
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded bg-ink" /> On track
          </span>
        </div>
      </div>
      <ul className="flex flex-1 items-end gap-2.5 rounded-[20px] bg-inset px-3 pt-4 pb-2">
        {STAGES.map((stage) => {
          const inStage = caseload.filter((e) => e.student.stage === stage);
          const onTrack = inStage.filter((e) => e.priority.group === "track").length;
          const flagged = inStage.length - onTrack;
          return (
            <li key={stage} className="flex min-w-0 flex-1 flex-col items-center gap-[3px]">
              <span className="sr-only">
                {STAGE_LABELS[stage]}: {inStage.length} students, {flagged} flagged
              </span>
              <span aria-hidden="true" className="mb-[3px] text-[15px] font-medium">{inStage.length}</span>
              <span aria-hidden="true" className="stripes-lime w-full max-w-11 rounded-lg" style={{ height: flagged * PIXELS_PER_STUDENT }} />
              <span aria-hidden="true" className="w-full max-w-11 rounded-lg bg-ink" style={{ height: onTrack * PIXELS_PER_STUDENT }} />
              <span aria-hidden="true" className="flex min-h-[26px] items-center text-[13px] text-soft max-sm:text-xs">
                {stage === "mcat-prep" ? "MCAT" : stage === "interviewing" ? "Interviews" : STAGE_LABELS[stage]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
