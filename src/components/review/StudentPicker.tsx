import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { buttonStyles, fieldStyle } from "@/components/buttonStyles";
import { GroupDot } from "@/components/GroupDot";
import type { Stage } from "@/data/types";
import { GROUP_LABELS, STAGE_LABELS } from "@/logic/caseload";
import type { Group } from "@/logic/priority";
import { setReviewed } from "@/store/caseloadStore";
import { useReview } from "./ReviewContext";

interface Props {
  query: string;
  onQueryChange: (query: string) => void;
  stage: Stage | "all";
  onStageChange: (stage: Stage | "all") => void;
  total: number;
}

export function StudentPicker({ query, onQueryChange, stage, onStageChange, total }: Props) {
  const { current, visible, reviewed } = useReview();

  return (
    <section aria-label="Students" className="flex flex-col overflow-hidden rounded-panel bg-white lg:h-full">
      <div className="flex flex-col gap-3.5 px-5.5 pt-5.5 pb-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-[22px] font-medium tracking-[-0.02em]">Weekly review</h1>
          <span aria-live="polite" className="text-[15px] text-muted">
            {reviewed.size} of {total} reviewed
          </span>
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            aria-label="Find a student"
            placeholder="Find a student"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className={fieldStyle}
          />
          <select
            aria-label="Stage"
            value={stage}
            onChange={(event) => onStageChange(event.target.value as Stage | "all")}
            className={fieldStyle}
          >
            <option value="all">All stages</option>
            {Object.entries(STAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="min-h-0 flex-1 px-2.5 pb-5 lg:overflow-y-auto">
        {visible.length === 0 && (
          <div className="px-3 py-2">
            <p>No students match.</p>
            <button
              type="button"
              className={buttonStyles.quiet}
              onClick={() => {
                onQueryChange("");
                onStageChange("all");
              }}
            >
              Show all {total}
            </button>
          </div>
        )}

        {(Object.keys(GROUP_LABELS) as Group[]).map((group) => {
          const entries = visible.filter((e) => e.priority.group === group);
          if (entries.length === 0) return null;
          const toReview = entries.map((e) => e.student.id).filter((id) => !reviewed.has(id));
          return (
            <section key={group} className="pb-3.5">
              <div className="flex min-h-11 items-center justify-between px-3 text-[15px]">
                <h2 className="font-medium text-muted">{GROUP_LABELS[group]}, {entries.length}</h2>
                {group === "track" && toReview.length > 0 && (
                  <button type="button" className={buttonStyles.quiet} onClick={() => setReviewed(toReview, true)}>
                    Mark all reviewed
                  </button>
                )}
              </div>
              <ul>
                {entries.map(({ student, priority }) => {
                  const isCurrent = student.id === current?.student.id;
                  const isReviewed = reviewed.has(student.id);
                  return (
                    <li key={student.id}>
                      <Link
                        href={`/review/${student.id}`}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`flex gap-3 rounded-2xl px-3 py-2.5 -outline-offset-2 transition-colors ${
                          isCurrent ? "lg:bg-[#e9f7cf]" : "hover:bg-inset"
                        }`}
                      >
                        <Avatar name={student.name} />
                        <span className="min-w-0 flex-1 self-center">
                        <span className="flex justify-between gap-3">
                          <span className={`font-medium ${isReviewed ? "text-muted" : ""}`}>{student.name}</span>
                          <span className="text-sm text-muted">
                            {isReviewed ? "Reviewed" : STAGE_LABELS[student.stage]}
                          </span>
                        </span>
                        {group !== "track" && !isReviewed && (
                          <span className="flex items-baseline gap-2 text-[15px] text-soft">
                            <GroupDot group={group} />
                            {priority.reasons[0].text}
                          </span>
                        )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
