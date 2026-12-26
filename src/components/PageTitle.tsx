/** The heading of a page, with what can be done there beside it. */
export function PageTitle({ title, children, actions }: { title: string; children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-2">
      <div>
        <h1 className="text-title font-medium text-balance">{title}</h1>
        <div className="mt-0.5 text-muted">{children}</div>
      </div>
      <div className="flex flex-wrap gap-2.5">{actions}</div>
    </header>
  );
}
