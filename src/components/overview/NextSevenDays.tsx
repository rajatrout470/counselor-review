import type { UpcomingEvent } from "@/logic/caseload";
import { toDate } from "@/logic/dates";

interface Props {
  events: UpcomingEvent[];
  today: Date;
}

export function NextSevenDays({ events, today }: Props) {
  return (
    <section className="rounded-panel bg-white p-6">
      <h2 className="mb-3.5 text-[22px] font-medium tracking-[-0.02em]">Next 7 days</h2>
      {events.length === 0 && <p className="text-muted">No interviews, deadlines or sessions.</p>}
      <ul className="flex flex-col gap-4">
        {events.map((event) => {
          const date = toDate(event.day, today);
          return (
            <li key={event.key} className="flex items-center gap-3.5">
              <span className="w-[50px] flex-none rounded-[14px] bg-ground py-1.5 text-center leading-tight">
                <span className="block text-[13px] text-muted">
                  {date.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <span className="block text-[19px] font-medium">{date.getDate()}</span>
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{event.name}</span>
                <span className="block text-[15px] text-muted">{event.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
