import Link from "next/link";
import { buttonStyles } from "@/components/buttonStyles";
import type { Student } from "@/data/types";

interface Props {
  reviewed: number;
  total: number;
  /** The most urgent student not reviewed yet. */
  next: Student | undefined;
}

export function ReviewProgress({ reviewed, total, next }: Props) {
  return (
    <section className="flex flex-col justify-between gap-6 rounded-panel bg-white p-6">
      <div>
        <h2 className="text-[17px] font-medium">Reviewed this week</h2>
        <p className="mt-2 text-[52px] leading-none font-medium tracking-[-0.04em]">
          {reviewed} <span className="text-xl tracking-normal text-muted">of {total}</span>
        </p>
      </div>
      <div>
        <div aria-hidden="true" className="stripes-empty h-[18px] overflow-hidden rounded-full">
          <div className="h-full rounded-full bg-forest transition-[width]" style={{ width: `${total && (reviewed / total) * 100}%` }} />
        </div>
        <p className="mt-2.5 text-[15px] text-muted">
          {next ? `Next up: ${next.name}` : "You are done for this week."}
        </p>
      </div>
      <Link href={next ? `/review/${next.id}` : "/review"} className={buttonStyles.primary}>
        {!next ? "Look back" : reviewed === 0 ? "Start review" : "Continue review"}
      </Link>
    </section>
  );
}
