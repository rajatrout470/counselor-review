import Link from "next/link";
import type { ComponentProps } from "react";

const PILL = "inline-flex min-h-control cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap disabled:cursor-default disabled:opacity-55";
const TEXT = `${PILL} underline-offset-4 hover:underline`;

const VARIANTS = {
  /** What the counselor came to do. One per screen. */
  primary: `${PILL} bg-action px-5 text-on-action hover:bg-action-hover`,
  /** Everything else that needs an outline to be found. */
  secondary: `${PILL} border border-field bg-card px-4.5 hover:bg-hover`,
  /** The main action where it sits on green. */
  onBrand: `${PILL} bg-white px-5 text-inverse hover:bg-white/90`,
  danger: `${PILL} bg-danger-fill px-5 text-white hover:bg-danger-deep`,
  /** Adds to or edits the section it sits in. */
  quiet: `${TEXT} text-link`,
  quietDanger: `${TEXT} text-danger`,
  /** No look of its own, for rows, tabs and days that are pressed like buttons. */
  plain: "cursor-pointer disabled:cursor-default",
};

type Variant = keyof typeof VARIANTS;

export function Button({ variant, className = "", type = "button", ...props }: ComponentProps<"button"> & { variant: Variant }) {
  return <button type={type} className={`${VARIANTS[variant]} ${className}`} {...props} />;
}

/** Goes to another page, but looks like a button. */
export function ButtonLink({ variant, className = "", ...props }: ComponentProps<typeof Link> & { variant: Variant }) {
  return <Link className={`${VARIANTS[variant]} ${className}`} {...props} />;
}
