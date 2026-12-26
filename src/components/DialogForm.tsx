"use client";

import { useRef, useState } from "react";
import { errorMessage } from "@/store/api";
import { buttonStyles } from "./buttonStyles";
import { Dialog } from "./Dialog";

interface Props {
  title: string;
  submitLabel: string;
  isDanger?: boolean;
  /** For long text. Asks before closing would lose what was typed. */
  isLong?: boolean;
  /** Another action, shown apart from saving. */
  footer?: React.ReactNode;
  /** Throw an Error to keep the window open and show its message. */
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
  children: React.ReactNode;
}

/** A form in a window. Nothing typed is lost if saving fails. */
export function DialogForm({ title, submitLabel, isDanger, isLong, footer, onSubmit, onClose, children }: Props) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isChanged = useRef(false);

  function cancel() {
    if (isLong && isChanged.current && !window.confirm("Close without saving your changes?")) return;
    onClose();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const data = new FormData(event.currentTarget);
    setIsSaving(true);
    setError("");
    try {
      await onSubmit(data);
      onClose();
    } catch (problem) {
      setError(errorMessage(problem));
      setIsSaving(false);
    }
  }

  return (
    <Dialog title={title} isWide={isLong} onClose={cancel}>
      <form onSubmit={submit} onInput={() => (isChanged.current = true)} noValidate className="flex flex-col gap-4">
        {children}
        <p role="alert" className="font-medium text-danger empty:hidden">{error}</p>
        <div className="mt-1 flex flex-row-reverse justify-start gap-4">
          <button type="submit" disabled={isSaving} className={isDanger ? buttonStyles.danger : buttonStyles.primary}>
            {isSaving ? "Saving…" : submitLabel}
          </button>
          <button type="button" className={buttonStyles.quiet} onClick={cancel}>Cancel</button>
          {footer && <span className="mr-auto">{footer}</span>}
        </div>
      </form>
    </Dialog>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 text-meta text-soft ${className}`}>
      {label}
      {children}
    </label>
  );
}
