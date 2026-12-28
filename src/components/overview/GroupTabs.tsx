import { Button } from "@/components/ui/Button";

export type Filter = "now" | "week" | "track" | "issues";

export interface Tab {
  filter: Filter;
  label: string;
  count: number;
}

interface Props {
  tabs: Tab[];
  selected: Filter;
  onSelect: (filter: Filter) => void;
}

/** Chooses which students the list below shows. */
export function GroupTabs({ tabs, selected, onSelect }: Props) {
  return (
    // Phones scroll it sideways, out to the edge of the card.
    <div role="group" aria-label="Student groups" className="flex gap-1 overflow-x-auto -mx-0.5 p-0.5 max-md:-mx-5 max-md:px-5">
      {tabs.map(({ filter, label, count }) => {
        const isSelected = filter === selected;
        return (
          <Button
            variant="plain"
            key={filter}
            aria-pressed={isSelected}
            onClick={() => onSelect(filter)}
            className={`flex min-h-control flex-none items-center gap-2 rounded-full px-4 ${
              isSelected ? "bg-selected font-medium text-link" : "text-muted hover:bg-hover hover:text-ink"
            }`}
          >
            {label}
            <span>{count}</span>
          </Button>
        );
      })}
    </div>
  );
}
