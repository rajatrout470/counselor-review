"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { dismissToast, useToast, type Toast } from "@/store/toast";

const VISIBLE_MS = 8000;

/** Tells the counselor what was saved, or what went wrong, wherever they are. */
export function Toaster() {
  const toast = useToast();
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-20 z-20 flex justify-center lg:bottom-6"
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

  const button = "min-h-9 cursor-pointer pointer-coarse:min-h-11 rounded-full px-3 font-medium hover:bg-white/15 focus-visible:outline-white";
  return (
    <div
      onMouseEnter={() => setIsHeld(true)}
      onMouseLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
      className={`pointer-events-auto flex max-w-xl items-center gap-2 rounded-full py-1 pr-1 pl-5 text-white shadow-overlay ${
        toast.isError ? "bg-[#9c2b18]" : "bg-[#20231f]"
      }`}
    >
      <p className="py-2">{toast.message}</p>
      {toast.undo && (
        <button
          type="button"
          className={`${button} text-[#b9dcae]`}
          onClick={() => {
            dismissToast();
            toast.undo?.();
          }}
        >
          Undo
        </button>
      )}
      <button type="button" aria-label="Dismiss" className={button} onClick={dismissToast}><Icon name="close" /></button>
    </div>
  );
}
