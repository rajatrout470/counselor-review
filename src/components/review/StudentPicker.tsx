import Link from "next/link";
import { GroupDot } from "@/components/GroupDot";
import { NoMatches } from "@/components/NoMatches";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Heading } from "@/components/ui/Heading";
import { Icon } from "@/components/ui/Icon";
import { listLinkStyle } from "@/components/ui/styles";
import type { Stage } from "@/data/types";
import { GROUP_LABELS, STAGE_LABELS, STAGE_FILTERS } from "@/logic/caseload";
import type { Group } from "@/logic/priority";
import { count } from "@/logic/text";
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
    showToast({ message: `${count(ids.length, "student")} reviewed.`, undo: () => setReviewed(ids, false) });
  }

  return (
    <section aria-label="Students" className="flex flex-col overflow-hidden rounded-card bg-card lg:h-full">
      <div className="border-b border-line px-5 pt-5 pb-4 lg:flex lg:h-20 lg:items-center lg:py-0">
        <div className="flex flex-1 items-center justify-between gap-3">
          <div>
            <Heading as="h1">Weekly review</Heading>
            <p aria-live="polite" className="text-muted">{reviewed.size} of {total} reviewed</p>
          </div>
          <Select
            aria-label="Stage"
            options={STAGE_FILTERS}
            value={stage}
            onChange={(event) => onStageChange(event.target.value as Stage | "all")}
            className="max-w-34"
          />
        </div>
        {/* The sidebar has a search on wide screens. */}
        <Input
          type="search"
          aria-label="Filter by name"
          placeholder="Find a student"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          className="mt-3 lg:hidden"
        />
      </div>

      <div className="min-h-0 flex-1 px-2.5 pb-5 lg:overflow-y-auto">
        {visible.length === 0 && (
          <NoMatches
            onClear={() => {
              onQueryChange("");
              onStageChange("all");
            }}
          />
        )}

        {(Object.keys(GROUP_LABELS) as Group[]).map((group) => {
          const entries = visible.filter((e) => e.priority.group === group);
          if (entries.length === 0) return null;
          const toReview = entries.map((e) => e.student.id).filter((id) => !reviewed.has(id));
          return (
            <section key={group} className="pt-3">
              <div className="flex min-h-control items-center justify-between px-2.5 text-meta">
                <h2 className="flex items-baseline gap-2 text-muted"><GroupDot group={group} />{GROUP_LABELS[group]}, {entries.length}</h2>
                {group === "track" && toReview.length > 0 && (
                  <Button variant="quiet" onClick={() => markAll(toReview)}>
                    Mark all reviewed
                  </Button>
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
                        className={`${listLinkStyle} ${isCurrent ? "lg:bg-selected!" : ""}`}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className={isReviewed ? "text-muted" : "font-medium"}>{student.name}</span>
                          {isReviewed && <span className="flex items-center gap-1 text-meta text-muted"><Icon name="check" />Reviewed</span>}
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
