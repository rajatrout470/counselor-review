import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { Icon } from "@/components/ui/Icon";

/**
 * Always at the right edge, so every arrow on the tab lines up. Clicks go
 * through it: once rotated it sits above the bar's button and would block it.
 */
function Arrow({ isOpen }: { isOpen: boolean }) {
  return <Icon name="down" className={`pointer-events-none text-muted ${isOpen ? "rotate-180" : ""}`} />;
}

interface SectionProps {
  title: string;
  /** What is inside. Shown even when closed. */
  summary: string;
  addLabel: string;
  onAdd: () => void;
  children: ReactNode;
}

/** A section that folds down to its heading. Starts open, so nothing is hidden at first. */
export function DropdownSection({ title, summary, addLabel, onAdd, children }: SectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const id = useId();

  return (
    <section>
      {/* The heading's button covers the whole bar, except where "Add" sits on top of it. */}
      <div className="relative -mx-3 flex items-center rounded-row px-3 py-2 hover:bg-hover">
        <div className="min-w-0 flex-1">
          <Heading as="h3">
            <Button
              variant="plain"
              aria-expanded={isOpen}
              aria-controls={id}
              className="text-left outline-none after:absolute after:inset-0 after:rounded-row focus-visible:after:outline-2 focus-visible:after:outline-link"
              onClick={() => setIsOpen(!isOpen)}
            >
              {title}
            </Button>
          </Heading>
          <p className="text-muted">{summary}</p>
        </div>
        <Button
          variant="quiet"
          className="relative -my-2 self-stretch rounded-row! px-4"
          onClick={() => {
            setIsOpen(true);
            onAdd();
          }}
        >
          {addLabel}
        </Button>
        <Arrow isOpen={isOpen} />
      </div>
      <div id={id} hidden={!isOpen} className="pt-1.5">{children}</div>
    </section>
  );
}

interface RowProps {
  title: string;
  detail: string;
  /** Shown even when closed. */
  problem?: string | null;
  editLabel: string;
  /** Leave out when it is already offered in the list of things to do. */
  onEdit?: () => void;
  children: ReactNode;
}

/** One essay or activity. Closed, it is a line or two; open, it shows everything. */
export function DropdownRow({ title, detail, problem, editLabel, onEdit, children }: RowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  const header = useRef<HTMLButtonElement>(null);

  function close() {
    setIsOpen(false);
    // The end of a long essay can be far below its title.
    header.current?.focus();
  }

  return (
    <li className="border-t border-line">
      <Button
        variant="plain"
        ref={header}
        aria-expanded={isOpen}
        aria-controls={id}
        className="-mx-3 flex w-[calc(100%+1.5rem)] items-center gap-4 rounded-row px-3 py-3 text-left -outline-offset-2 hover:bg-hover"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium wrap-anywhere">{title}</span>
          <span className="block text-meta text-muted">{detail}</span>
          {problem && <span className="block text-meta font-medium text-danger">{problem}</span>}
        </span>
        <Arrow isOpen={isOpen} />
      </Button>
      <div id={id} hidden={!isOpen} className="pt-2 pb-5">
        {/* About 70 characters a line, which is comfortable for a long essay. */}
        <div className="flex max-w-[600px] flex-col gap-4 whitespace-pre-wrap text-ink wrap-anywhere">{children}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {onEdit && <Button aria-label={`${editLabel}: ${title}`} variant="secondary" onClick={onEdit}>{editLabel}</Button>}
          <Button aria-label={`Close ${title}`} variant="quiet" onClick={close}>Close</Button>
        </div>
      </div>
    </li>
  );
}
