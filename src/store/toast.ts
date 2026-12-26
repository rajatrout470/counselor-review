import { useSyncExternalStore } from "react";

export interface Toast {
  id: number;
  message: string;
  isError?: boolean;
  /** Takes back what the message is about. */
  undo?: () => void;
}

let current: Toast | null = null;
let lastId = 0;
const listeners = new Set<() => void>();

function set(toast: Toast | null) {
  current = toast;
  listeners.forEach((notify) => notify());
}

/** Shows a short message, replacing the one before it. */
export function showToast(toast: Omit<Toast, "id">) {
  set({ ...toast, id: ++lastId });
}

export function dismissToast() {
  set(null);
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

export function useToast(): Toast | null {
  return useSyncExternalStore(subscribe, () => current, () => null);
}
