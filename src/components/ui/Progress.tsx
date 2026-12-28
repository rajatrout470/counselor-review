/** A bar beside a number that says the same thing, so screen readers skip it. */
export function Progress({ value, total, isOnBrand }: { value: number; total: number; isOnBrand?: boolean }) {
  return (
    <span aria-hidden="true" className={`block h-1 overflow-hidden rounded-full ${isOnBrand ? "bg-black/25" : "bg-selected"}`}>
      <span className={`block h-full rounded-full ${isOnBrand ? "bg-white" : "bg-brand"}`} style={{ width: `${total && (value / total) * 100}%` }} />
    </span>
  );
}
