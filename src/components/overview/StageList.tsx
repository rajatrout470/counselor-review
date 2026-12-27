import Link from "next/link";
import { cardStyle } from "@/components/buttonStyles";
import type { Stage } from "@/data/types";
import { STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";

const STAGES = Object.keys(STAGE_LABELS) as Stage[];

/** Where in the application year the trouble is. Each stage opens its students. */
export function StageList({ caseload }: { caseload: CaseloadEntry[] }) {
  return (
    <section className={cardStyle}>
      <h2 className="text-heading font-medium">Who needs help, by stage</h2>
      <p className="mb-3 text-meta text-muted">Students to act on, out of everyone at that stage</p>
      <ul className="-mx-2">
        {STAGES.map((stage) => {
          const inStage = caseload.filter((e) => e.student.stage === stage);
          const flagged = inStage.filter((e) => e.priority.group !== "track").length;
          return (
            <li key={stage}>
              <Link href={`/students?stage=${stage}`} className="block rounded-row px-2 py-2 hover:bg-hover">
                <span className="flex justify-between gap-3">
                  <span>{STAGE_LABELS[stage]}</span>
                  <span className="text-muted">{flagged} of {inStage.length}</span>
                </span>
                <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-selected">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${inStage.length && (flagged / inStage.length) * 100}%` }} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
