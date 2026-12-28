import type { ReactNode } from "react";

interface ColumnsProps {
  children: ReactNode;
  /** Background on the student. Beside the work when there is room, below it when there isn't. */
  aside: ReactNode;
}

/** Both tabs share this shape: the work on the left, who the student is on the right. */
export function Columns({ children, aside }: ColumnsProps) {
  return (
    <div className="@container">
      <div className="grid items-start gap-x-12 gap-y-10 @3xl:grid-cols-[minmax(0,1fr)_264px]">
        <div className="flex min-w-0 flex-col gap-7">{children}</div>
        <aside className="flex min-w-0 flex-col gap-7 max-lg:border-t max-lg:border-line max-lg:pt-8 @3xl:border-t-0 @3xl:pt-0">{aside}</aside>
      </div>
    </div>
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
