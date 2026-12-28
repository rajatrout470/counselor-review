import { Button } from "./ui/Button";

/** When a search or filter leaves nobody in the list. */
export function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <div className="p-2.5">
      <p>No students match.</p>
      <Button variant="quiet" onClick={onClear}>Clear filters</Button>
    </div>
  );
}
