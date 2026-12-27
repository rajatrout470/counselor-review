import { useId, type ReactNode, type Ref } from "react";

interface ColumnsProps {
  children: ReactNode;
  /** Background on the student. Beside the work when there is room, below it when there isn't. */
  aside: ReactNode;
}

/** Both tabs share this shape: the work on the left, who the student is on the right. */
export function Columns({ children, aside }: ColumnsProps) {
  return (
    <div className="@container">
      <div className="grid items-start gap-x-8 gap-y-10 @3xl:grid-cols-[minmax(0,1fr)_288px]">
        <div className="flex min-w-0 flex-col gap-7">{children}</div>
        <aside className="flex min-w-0 flex-col gap-8 max-lg:border-t max-lg:border-line max-lg:pt-8 @3xl:border-t-0 @3xl:border-l @3xl:border-line @3xl:pt-0 @3xl:pl-8">{aside}</aside>
      </div>
    </div>
  );
}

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
      <h3 ref={titleRef} id={id} tabIndex={-1} className="text-heading font-semibold outline-none">{title}</h3>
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
      <div className="mb-1.5 flex min-h-10 items-center justify-between gap-4 pointer-coarse:min-h-11">
        <h3 className="text-heading font-medium">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One dated thing. Dates share a column, so they can be read straight down. */
export function DatedRow({ date, isLate, children }: { date: string; isLate?: boolean; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[84px_minmax(0,1fr)] gap-x-4 border-t border-line py-3">
      <p className={`font-medium ${isLate ? "text-danger" : "text-soft"}`}>{date}</p>
      {children}
    </li>
  );
}

export const emptyStyle = "border-t border-line py-3 text-muted";
