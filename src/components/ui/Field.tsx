import type { ComponentProps, ReactNode } from "react";

// Phones zoom in on inputs with text smaller than 16px.
const BOX = "block min-h-control w-full min-w-0 rounded-field border border-field bg-card px-3.5 text-body text-ink placeholder:text-muted pointer-coarse:text-base";

/** A box on its own. Give it an aria-label, or use TextField. */
export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${BOX} ${className}`} {...props} />;
}

interface SelectProps extends ComponentProps<"select"> {
  /** What each value is called, or the values when they are already words. */
  options: Record<string, string> | readonly string[];
}

/** The browser's own list, so it works with any keyboard, phone or screen reader. */
export function Select({ options, className = "", ...props }: SelectProps) {
  const entries = Array.isArray(options) ? options.map((option) => [option, option]) : Object.entries(options);
  return (
    <select className={`${BOX} select-arrow cursor-pointer ${className}`} {...props}>
      {entries.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  );
}

/** Round. Wrap it in a label, or give it an aria-label. */
export function Checkbox(props: Omit<ComponentProps<"input">, "type" | "className">) {
  return <input type="checkbox" className="check-circle size-5 flex-none cursor-pointer pointer-coarse:size-6" {...props} />;
}

export function CheckboxField({ label, ...props }: ComponentProps<typeof Checkbox> & { label: ReactNode }) {
  return (
    <label className="flex min-h-control flex-none cursor-pointer items-center gap-2.5 self-end justify-self-start">
      <Checkbox {...props} />
      <span>{label}</span>
    </label>
  );
}

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-1 text-meta text-soft">{label}{children}</label>;
}

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return <Labelled label={label}><Input {...props} /></Labelled>;
}

export function SelectField({ label, ...props }: SelectProps & { label: string }) {
  return <Labelled label={label}><Select {...props} /></Labelled>;
}

export function TextAreaField({ label, ...props }: Omit<ComponentProps<"textarea">, "className"> & { label: string }) {
  return <Labelled label={label}><textarea className={`${BOX} py-2.5`} {...props} /></Labelled>;
}
