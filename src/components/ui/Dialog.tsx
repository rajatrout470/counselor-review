"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { Title } from "./Heading";
import { cardStyle } from "./styles";

interface Props {
  title: string;
  /** For long text, such as essays. */
  isWide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** A window over the page. The browser traps focus and puts it back on closing. */
export function Dialog({ title, isWide, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect, so it closes before React removes it and focus can return.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`${isWide ? "w-[min(760px,calc(100vw-24px))]" : "w-[min(520px,calc(100vw-24px))]"} m-auto max-h-[calc(100dvh-24px)] overflow-y-auto text-ink ${cardStyle} backdrop:bg-scrim`}
    >
      <Title as="h2" id={titleId} className="mb-4">{title}</Title>
      {children}
    </dialog>
  );
}
