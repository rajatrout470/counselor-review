import Link from "next/link";
import { buttonStyles, fieldStyle, selectStyle } from "@/components/buttonStyles";
import { GroupDot } from "@/components/GroupDot";
import { Icon } from "@/components/Icon";
import type { Stage } from "@/data/types";
import { GROUP_LABELS, STAGE_LABELS } from "@/logic/caseload";
import type { Group } from "@/logic/priority";
import { setReviewed } from "@/store/caseloadStore";
import { showToast } from "@/store/toast";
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

  function markAll(ids: string[]) {
    setReviewed(ids, true);
    showToast({ message: `${ids.length} ${ids.length === 1 ? "student" : "students"} reviewed.`, undo: () => setReviewed(ids, false) });
  }

  return (
    <section aria-label="Students" className="flex flex-col overflow-hidden rounded-card bg-card lg:h-full">
      <div className="border-b border-line px-5 pt-5 pb-4 lg:flex lg:h-20 lg:items-center lg:py-0">
        <div className="flex flex-1 items-center justify-between gap-3">
          <div>
            <h1 className="text-heading font-medium">Weekly review</h1>
            <p aria-live="polite" className="text-muted">{reviewed.size} of {total} reviewed</p>
          </div>
          <select
            aria-label="Stage"
            value={stage}
            onChange={(event) => onStageChange(event.target.value as Stage | "all")}
            className={`${selectStyle} max-w-34`}
          >
            <option value="all">All stages</option>
            {Object.entries(STAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        {/* The sidebar has a search on wide screens. */}
        <input
          type="search"
          aria-label="Filter by name"
          placeholder="Find a student"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          className={`${fieldStyle} mt-3 lg:hidden`}
        />
      </div>

      <div className="min-h-0 flex-1 px-2.5 pb-5 lg:overflow-y-auto">
        {visible.length === 0 && (
          <div className="p-2.5">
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
            <section key={group} className="pt-3">
              <div className="flex min-h-9 items-center justify-between px-2.5 text-meta">
                <h2 className="flex items-baseline gap-2 text-muted"><GroupDot group={group} />{GROUP_LABELS[group]}, {entries.length}</h2>
                {group === "track" && toReview.length > 0 && (
                  <button type="button" className={buttonStyles.quiet} onClick={() => markAll(toReview)}>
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
                        className={`flex flex-col justify-center rounded-row px-2.5 py-2 -outline-offset-2 pointer-coarse:min-h-11 ${isCurrent ? "max-lg:hover:bg-hover lg:bg-selected" : "hover:bg-hover"}`}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className={isReviewed ? "text-muted" : "font-medium"}>{student.name}</span>
                          {isReviewed && <span className="flex items-center gap-1 text-meta text-muted"><Icon name="check" className="size-3.5" />Reviewed</span>}
                        </span>
                        {!isReviewed && (
                          <span className="block text-meta text-muted">
                            {group === "track" ? STAGE_LABELS[student.stage] : priority.reasons[0].text}
                          </span>
                        )}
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
