"use client";

import { useId, useLayoutEffect, useRef } from "react";

interface Props {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** A window over the page. The browser traps focus and puts it back on closing. */
export function Dialog({ title, onClose, children }: Props) {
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
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(560px,calc(100vw-24px))] overflow-y-auto rounded-panel bg-white p-7 text-ink backdrop:bg-ink/45 max-md:p-5"
    >
      <h2 id={titleId} className="mb-4 text-2xl font-medium tracking-[-0.02em]">{title}</h2>
      {children}
    </dialog>
  );
}
