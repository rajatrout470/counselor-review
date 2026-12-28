import { Title } from "./Heading";

/** The heading of a page, with what can be done there beside it. */
export function PageTitle({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-2">
      <div>
        <Title>{title}</Title>
        <div className="mt-0.5 text-muted">{children}</div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
