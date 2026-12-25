"use client";

import { useEffect, useState } from "react";
import { dismissToast, useToast, type Toast } from "@/store/toast";

const VISIBLE_MS = 8000;

/** Tells the counselor what was saved, or what went wrong, wherever they are. */
export function Toaster() {
  const toast = useToast();
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-22 z-20 flex justify-center lg:bottom-6"
    >
      {toast && <ToastCard key={toast.id} toast={toast} />}
    </div>
  );
}

function ToastCard({ toast }: { toast: Toast }) {
  const [isHeld, setIsHeld] = useState(false);

  // Errors stay until dismissed. Others wait while the pointer or focus is on them.
  useEffect(() => {
    if (isHeld || toast.isError) return;
    const timer = setTimeout(dismissToast, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [isHeld, toast.isError]);

  const button = "min-h-11 cursor-pointer rounded-full px-3.5 font-medium hover:bg-white/15 focus-visible:outline-white";
  return (
    <div
      onMouseEnter={() => setIsHeld(true)}
      onMouseLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
      className={`toast-in pointer-events-auto flex max-w-xl items-center gap-2 rounded-[26px] py-1 pr-1.5 pl-5 text-white shadow-lg ${
        toast.isError ? "bg-[#962808]" : "bg-ink"
      }`}
    >
      <p className="py-2">{toast.message}</p>
      {toast.undo && (
        <button
          type="button"
          className={`${button} text-lime`}
          onClick={() => {
            dismissToast();
            toast.undo?.();
          }}
        >
          Undo
        </button>
      )}
      <button type="button" aria-label="Dismiss" className={button} onClick={dismissToast}>✕</button>
    </div>
  );
}
