const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center font-medium transition-colors disabled:cursor-default disabled:opacity-55";

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  /** The one main action on a screen. */
  primary: `${BASE} rounded-full bg-lime px-5.5 enabled:hover:bg-[#a5e03f] [a&]:hover:bg-[#a5e03f]`,
  /** Fixes something for a student. */
  dark: `${BASE} rounded-full bg-ink px-4.5 text-white hover:bg-soft`,
  light: `${BASE} rounded-full bg-white px-4.5 hover:bg-inset`,
  danger: `${BASE} rounded-full bg-[#b3300a] px-5.5 text-white hover:bg-[#962808]`,
  quiet: `${BASE} underline decoration-[#9aa19d] underline-offset-4 hover:decoration-ink`,
};

export const fieldStyle =
  "block min-h-11 w-full min-w-0 rounded-[14px] border border-[#858c88] bg-white px-3.5 text-base placeholder:text-muted";
