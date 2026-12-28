import { useId, type ReactNode, type Ref } from "react";
import { Heading } from "./Heading";

interface PanelProps {
  /** A line above the title, such as the student's group. */
  label?: ReactNode;
  title: string;
  hint?: string;
  titleRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}

/** The first thing to read on a tab. The only tinted area, so there is one per tab. */
export function Panel({ label, title, hint, titleRef, children }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-card bg-ground px-5 py-4.5">
      {label && <p className="mb-1 flex items-center gap-2 text-meta font-medium text-soft">{label}</p>}
      <Heading as="h3" ref={titleRef} id={id} tabIndex={-1} className="outline-none">{title}</Heading>
      {hint && <p className="mt-0.5 text-soft">{hint}</p>}
      {children}
    </section>
  );
}

/** Rows inside a panel. The usual hairline can't be seen on the tint. */
export const panelRowStyle = "border-t border-ink/12 py-3 first:mt-3.5 last:pb-0";

interface SectionProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

/** A titled list with, at most, one way to add to it. */
export function Section({ title, action, children }: SectionProps) {
  return (
    <section>
      <div className="mb-1.5 flex min-h-control items-center justify-between gap-4">
        <Heading as="h3">{title}</Heading>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Stands where a section's list would be. */
export function Empty({ children }: { children: ReactNode }) {
  return <p className="border-t border-line py-3 text-muted">{children}</p>;
}

/** Short labels, each with its value underneath. */
export function Facts({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className="flex flex-col gap-3">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-meta text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
