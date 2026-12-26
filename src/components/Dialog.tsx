"use client";

import { useId, useLayoutEffect, useRef } from "react";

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
      className={`${isWide ? "w-[min(760px,calc(100vw-24px))]" : "w-[min(520px,calc(100vw-24px))]"} m-auto max-h-[calc(100dvh-24px)] overflow-y-auto rounded-card bg-card p-7 max-md:p-5 text-ink backdrop:bg-[#171a18]/50`}
    >
      <h2 id={titleId} className="mb-4 text-title font-medium">{title}</h2>
      {children}
    </dialog>
  );
}
