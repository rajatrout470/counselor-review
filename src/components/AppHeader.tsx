"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { Logo } from "@/components/Logo";
import { formatDay } from "@/logic/dates";
import { isAuthPage } from "@/store/api";
import { useNow } from "@/store/useNow";

const PAGES = [
  { href: "/", label: "Overview" },
  { href: "/review", label: "Review" },
  { href: "/students", label: "Students" },
];

export function AppHeader() {
  const pathname = usePathname();
  const now = useNow();

  if (isAuthPage(pathname)) return null;

  return (
    <header className="flex flex-none items-center justify-between gap-3 px-4 pt-4 pb-3 md:px-7">
      <div className="flex-1 max-md:hidden">
        <Link href="/" aria-label="Caseload home" className="inline-flex min-h-11 items-center gap-2.5 text-xl font-semibold tracking-[-0.02em]">
          <Logo />
          Caseload
        </Link>
      </div>
      <nav aria-label="Main" className="flex rounded-full bg-white p-1">
        {PAGES.map(({ href, label }) => {
          const isCurrent = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full px-5.5 transition-colors max-md:px-3.5 ${
                isCurrent ? "bg-ink text-white" : "text-soft hover:bg-inset"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center justify-end gap-4 md:flex-1">
        <p className="whitespace-nowrap text-muted max-md:hidden">{now && formatDay(0, now)}</p>
        <AccountMenu />
      </div>
    </header>
  );
}
