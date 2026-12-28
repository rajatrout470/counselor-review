export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-heading font-medium">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-6 flex-none">
        <circle cx="16" cy="16" r="16" className="fill-brand" />
        <path d="M9.5 16.5l4.5 4.5 8.5-10" className="fill-none stroke-white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Caseload
    </span>
  );
}
