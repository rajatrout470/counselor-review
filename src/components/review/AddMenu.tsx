import { useId, useRef, useState } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { Icon } from "@/components/Icon";

interface Props {
  label: string;
  items: { label: string; onSelect: () => void }[];
}

/** One "Add" button for a list that takes more than one kind of thing. */
export function AddMenu({ label, items }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        setIsOpen(false);
        button.current?.focus();
      }}
    >
      <button ref={button} type="button" aria-expanded={isOpen} aria-controls={id} className={`${buttonStyles.quiet} gap-1`} onClick={() => setIsOpen(!isOpen)}>
        {label} <Icon name="down" />
      </button>
      {/* tabIndex keeps Safari, which doesn't focus clicked buttons, from closing this too early. */}
      <div id={id} hidden={!isOpen} tabIndex={-1} className="absolute top-full right-0 z-10 w-48 rounded-field bg-card p-1.5 shadow-overlay outline-none">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            className="flex min-h-10 w-full cursor-pointer items-center rounded-row px-3 text-left -outline-offset-2 hover:bg-hover pointer-coarse:min-h-11"
            onClick={() => {
              // Focus first, so closing the form comes back to a button that still shows.
              button.current?.focus();
              setIsOpen(false);
              item.onSelect();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
