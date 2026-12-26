import Link from "next/link";
import { useState } from "react";
import { cardStyle } from "@/components/buttonStyles";
import type { Day } from "@/data/types";
import type { UpcomingEvent } from "@/logic/caseload";
import { formatDay, toDate } from "@/logic/dates";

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
      <h2 className="text-heading font-medium">Next 7 days</h2>
      <div role="group" aria-label="Show one day" className="-mx-1 mt-3 flex justify-between">
        {DAYS.map((day) => {
          const date = toDate(day, today);
          const count = events.filter((e) => e.day === day).length;
          return (
            <button
              key={day}
              type="button"
              disabled={count === 0}
              aria-pressed={chosen === day}
              aria-label={`${formatDay(day, today)}, ${count} ${count === 1 ? "event" : "events"}`}
              onClick={() => setChosen(chosen === day ? null : day)}
              className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-row py-1 disabled:cursor-default"
            >
              <span className="text-meta text-muted">{day === 0 ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" })}</span>
              <span className={`flex size-8.5 items-center justify-center rounded-full ${
                chosen === day ? "bg-brand text-white" : count > 0 ? "bg-selected text-link group-hover:ring-1 group-hover:ring-link" : "text-muted"
              }`}>
                {date.getDate()}
              </span>
            </button>
          );
        })}
      </div>
      <ul className="-mx-2 mt-2">
        {shown.map((event) => (
          <li key={event.key}>
            <Link href={`/review/${event.studentId}`} className="flex justify-between gap-3 rounded-row px-2 py-1.5 hover:bg-hover">
              <span className="min-w-0">
                <span className="block font-medium">{event.name}</span>
                <span className="block text-meta text-muted">{event.text}</span>
              </span>
              <span className="text-meta whitespace-nowrap text-muted">{event.day === 0 ? "Today" : formatDay(event.day, today)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {events.length === 0 && <p className="mt-2 text-muted">No interviews, deadlines or sessions.</p>}
    </section>
  );
}
