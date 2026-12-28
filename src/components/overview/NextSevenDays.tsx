import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { cardStyle, listLinkStyle } from "@/components/ui/styles";
import type { Day } from "@/data/types";
import type { UpcomingEvent } from "@/logic/caseload";
import { formatDay, nameDay, toDate } from "@/logic/dates";
import { count } from "@/logic/text";

const DAYS: Day[] = [0, 1, 2, 3, 4, 5, 6, 7];

interface Props {
  /** From today through the last of DAYS, soonest first. */
  events: UpcomingEvent[];
  today: Date;
}

/** Shows everything coming up. Choosing a day narrows it to that day. */
export function NextSevenDays({ events, today }: Props) {
  const [chosen, setChosen] = useState<Day | null>(null);
  const shown = chosen === null ? events : events.filter((e) => e.day === chosen);

  return (
    <section className={cardStyle}>
      <Heading>Next 7 days</Heading>
      <div role="group" aria-label="Show one day" className="-mx-1 mt-3 flex justify-between">
        {DAYS.map((day) => {
          const date = toDate(day, today);
          const total = events.filter((e) => e.day === day).length;
          return (
            <Button
              variant="plain"
              key={day}
              disabled={total === 0}
              aria-pressed={chosen === day}
              aria-label={`${formatDay(day, today)}, ${count(total, "event")}`}
              onClick={() => setChosen(chosen === day ? null : day)}
              className="group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-row py-1"
            >
              <span className="text-meta text-muted">{day === 0 ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" })}</span>
              <span className={`flex size-8.5 items-center justify-center rounded-full ${
                chosen === day ? "bg-brand text-white" : total > 0 ? "bg-selected text-link group-hover:ring-1 group-hover:ring-link" : "text-muted"
              }`}>
                {date.getDate()}
              </span>
            </Button>
          );
        })}
      </div>
      <ul className="-mx-2.5 mt-2">
        {shown.map((event) => (
          <li key={event.key}>
            <Link href={`/review/${event.studentId}`} className={listLinkStyle}>
              <span className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="block font-medium">{event.name}</span>
                  <span className="block text-meta text-muted">{event.text}</span>
                </span>
                <span className="text-meta whitespace-nowrap text-muted">{nameDay(event.day, today)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {events.length === 0 && <p className="mt-2 text-muted">No interviews, deadlines or sessions.</p>}
    </section>
  );
}
