const BASE = "inline-flex min-h-11 cursor-pointer items-center justify-center font-medium";

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  /** The one main action on a screen. */
  primary: `${BASE} rounded-full bg-lime px-5.5 hover:bg-[#a5e03f]`,
  /** Fixes something for a student. */
  dark: `${BASE} rounded-full bg-ink px-4.5 text-white hover:bg-soft`,
  quiet: `${BASE} underline decoration-[#9aa19d] underline-offset-4 hover:decoration-ink`,
};
