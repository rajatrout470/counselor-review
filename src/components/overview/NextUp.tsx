import { ButtonLink } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import type { CaseloadEntry } from "@/logic/caseload";

interface Props {
  /** The most urgent student not reviewed yet. */
  next: CaseloadEntry | undefined;
  done: number;
  total: number;
}

/** The one solid block of colour on the page, because it's the thing to do. */
export function NextUp({ next, done, total }: Props) {
  return (
    <section className="rounded-card bg-brand p-6 text-white max-md:p-5">
      <h2>{next ? "Next to review" : "This week's review"}</h2>
      <p className="mt-1 text-title font-medium">{next ? next.student.name : "Everyone is reviewed"}</p>
      {next && <p>{next.priority.reasons[0]?.text ?? "Nothing needs action"}</p>}
      <ButtonLink href={next ? `/review/${next.student.id}` : "/review"} variant="onBrand" className="mt-5 w-full">
        {!next ? "Look back" : done === 0 ? "Start review" : "Continue review"}
      </ButtonLink>
      <div className="mt-5"><Progress value={done} total={total} isOnBrand /></div>
      <p className="mt-2 text-meta">{done} of {total} reviewed this week</p>
    </section>
  );
}
