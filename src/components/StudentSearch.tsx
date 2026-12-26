"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { matchesSearch, STAGE_LABELS } from "@/logic/caseload";
import { useStudents } from "@/store/useCaseload";
import { fieldStyle } from "./buttonStyles";
import { Icon } from "./Icon";

const MAX_RESULTS = 6;

/** Jumps to a student from any page. Enter opens the first match, which is shaded. */
export function StudentSearch() {
  const { students, isReady } = useStudents();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const matches = students
    .filter((s) => matchesSearch(`${s.name} ${s.profile.school}`, query))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, MAX_RESULTS);

  function clear() {
    setQuery("");
    setIsOpen(false);
  }

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        if (!query.trim() || !matches[0]) return;
        router.push(`/review/${matches[0].id}`);
        clear();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") clear();
      }}
    >
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label="Find a student"
        placeholder="Find a student"
        autoComplete="off"
        disabled={!isReady}
        value={query}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
        }}
        className={`${fieldStyle} rounded-full border-transparent bg-ground! pl-10`}
      />
      {isOpen && query.trim() && (
        // Without preventDefault, Safari closes this before the click lands.
        <div
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full right-0 mt-1.5 w-72 rounded-card bg-card p-2.5 shadow-overlay"
        >
          <p role="status" className={matches.length > 0 ? "sr-only" : "px-2.5 py-2 text-muted"}>
            {matches.length > 0 ? `${matches.length} shown` : "No students match."}
          </p>
          <ul>
            {matches.map((student) => (
              <li key={student.id} className="rounded-row first:bg-hover">
                <Link href={`/review/${student.id}`} onClick={clear} className="flex min-h-9 items-center justify-between gap-3 rounded-row px-3 hover:bg-hover pointer-coarse:min-h-11">
                  <span className="truncate">{student.name}</span>
                  <span className="flex-none text-meta text-muted">{STAGE_LABELS[student.stage]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
