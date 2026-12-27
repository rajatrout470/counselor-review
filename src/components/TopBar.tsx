"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { isAuthPage } from "@/store/api";
import { Logo } from "./Logo";
import { StudentSearch } from "./StudentSearch";

const PAGES = [
  { href: "/", label: "Overview" },
  { href: "/review", label: "Review" },
  { href: "/students", label: "Students" },
];

/** The review page's height depends on this taking up 72px. */
export function TopBarFrame({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-3 z-10 mx-auto mt-3 flex h-15 w-[calc(100%-24px)] max-w-[1392px] flex-none items-center justify-between gap-3 rounded-full bg-card p-1.5 md:w-[calc(100%-48px)]">
      {children}
    </header>
  );
}

export function TopBar() {
  const pathname = usePathname();
  if (isAuthPage(pathname)) return null;

  return (
    <TopBarFrame>
      <div className="flex h-full items-center md:gap-1">
        <Link href="/" aria-label="Caseload home" className="flex h-full items-center rounded-full pr-5 pl-3 max-md:hidden"><Logo /></Link>
        <nav aria-label="Main" className="flex h-full">
          {PAGES.map(({ href, label }) => {
            const isCurrent = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex h-full items-center rounded-full px-5 max-md:px-2.5 ${isCurrent ? "bg-brand font-medium text-white" : "text-soft hover:bg-hover"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex h-full items-center gap-2">
        {/* Narrower screens have a search on Review and Students. */}
        <div className="w-60 max-lg:hidden"><StudentSearch /></div>
        <AccountMenu />
      </div>
    </TopBarFrame>
  );
}
