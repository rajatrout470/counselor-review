export type Filter = "now" | "week" | "track" | "issues";

export interface Tile {
  filter: Filter;
  label: string;
  count: number;
  note: string;
}

interface Props {
  tiles: Tile[];
  selected: Filter;
  onSelect: (filter: Filter) => void;
}

/** Chooses which students the list shows. Phones use GroupMenu instead. */
export function GroupTiles({ tiles, selected, onSelect }: Props) {
  return (
    <section aria-label="Student groups" className="grid grid-cols-2 gap-3 rounded-panel bg-white p-3.5 max-md:hidden">
      {tiles.map(({ filter, label, count, note }) => {
        const isSelected = filter === selected;
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(filter)}
            className={`flex min-h-[132px] cursor-pointer flex-col items-start justify-between gap-2 rounded-[20px] px-4.5 py-4 text-left transition-colors ${
              isSelected ? "bg-forest text-white" : "bg-inset hover:bg-line"
            }`}
          >
            <span className="leading-tight">{label}</span>
            <span>
              <span className="block text-[38px] leading-none font-medium tracking-[-0.03em]">{count}</span>
              <span className={`mt-2 block text-sm ${isSelected ? "text-[#cfe3d9]" : "text-muted"}`}>{note}</span>
            </span>
          </button>
        );
      })}
    </section>
  );
}

/** The same choice as a menu, so it sits right above the list on a phone. */
export function GroupMenu({ tiles, selected, onSelect }: Props) {
  return (
    <select
      aria-label="Student group"
      value={selected}
      onChange={(event) => onSelect(event.target.value as Filter)}
      className="min-h-12 w-full rounded-[14px] border border-muted bg-white px-3.5 font-medium md:hidden"
    >
      {tiles.map(({ filter, label, count }) => (
        <option key={filter} value={filter}>
          {label} ({count})
        </option>
      ))}
    </select>
  );
}
