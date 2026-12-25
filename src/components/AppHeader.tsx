"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatDay } from "@/logic/dates";
import { useNow } from "@/store/useNow";

const PAGES = [
  { href: "/", label: "Overview" },
  { href: "/review", label: "Review" },
];

export function AppHeader() {
  const pathname = usePathname();
  const now = useNow();

  return (
    <header className="flex flex-none items-center justify-between gap-3 px-4 pt-4 pb-3 md:px-7">
      <p className="flex-1 text-xl font-semibold tracking-[-0.02em]">Caseload</p>
      <nav aria-label="Main" className="flex rounded-full bg-white p-1">
        {PAGES.map(({ href, label }) => {
          const isCurrent = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-5.5 max-md:px-4 ${
                isCurrent ? "bg-ink text-white" : "text-soft hover:bg-inset"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <p className="flex-1 text-right whitespace-nowrap text-muted max-md:hidden">
        {now && formatDay(0, now)}
      </p>
    </header>
  );
}
