import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { menuStyle, menuItemStyle } from "@/components/ui/styles";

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
      <Button ref={button} aria-expanded={isOpen} aria-controls={id} variant="quiet" className="gap-1" onClick={() => setIsOpen(!isOpen)}>
        {label} <Icon name="down" />
      </Button>
      {/* tabIndex keeps Safari, which doesn't focus clicked buttons, from closing this too early. */}
      <div id={id} hidden={!isOpen} tabIndex={-1} className={`${menuStyle} absolute top-full right-0 z-10 w-48 outline-none`}>
        {items.map((item) => (
          <Button
            variant="plain"
            key={item.label}
            className={menuItemStyle}
            onClick={() => {
              // Focus first, so closing the form comes back to a button that still shows.
              button.current?.focus();
              setIsOpen(false);
              item.onSelect();
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
