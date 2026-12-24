import type { Group } from "@/logic/priority";

const COLORS: Record<Group, string> = {
  now: "bg-now",
  week: "bg-week",
  track: "bg-track",
};

/** Decorative: the group is always named in words nearby. */
export function GroupDot({ group }: { group: Group }) {
  return <span aria-hidden="true" className={`size-2 flex-none rounded-full ${COLORS[group]}`} />;
}
