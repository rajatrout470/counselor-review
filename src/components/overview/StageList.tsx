import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { Progress } from "@/components/ui/Progress";
import { cardStyle, listLinkStyle } from "@/components/ui/styles";
import type { Stage } from "@/data/types";
import { STAGE_LABELS, type CaseloadEntry } from "@/logic/caseload";

const STAGES = Object.keys(STAGE_LABELS) as Stage[];

/** Where in the application year the trouble is. Each stage opens its students. */
export function StageList({ caseload }: { caseload: CaseloadEntry[] }) {
  return (
    <section className={cardStyle}>
      <Heading>Who needs help, by stage</Heading>
      <p className="mb-3 text-meta text-muted">Students to act on, out of everyone at that stage</p>
      <ul className="-mx-2.5">
        {STAGES.map((stage) => {
          const inStage = caseload.filter((e) => e.student.stage === stage);
          const flagged = inStage.filter((e) => e.priority.group !== "track").length;
          return (
            <li key={stage}>
              <Link href={`/students?stage=${stage}`} className={listLinkStyle}>
                <span className="flex justify-between gap-3">
                  <span>{STAGE_LABELS[stage]}</span>
                  <span className="text-muted">{flagged} of {inStage.length}</span>
                </span>
                <span className="mt-1.5 block"><Progress value={flagged} total={inStage.length} /></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
