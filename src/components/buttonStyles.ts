// 40px tall with a mouse, 44px where people use a finger.
const HEIGHT = "min-h-10 pointer-coarse:min-h-11";
const BASE = `inline-flex ${HEIGHT} cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap disabled:cursor-default disabled:opacity-55`;
const TEXT = `${BASE} underline-offset-4 hover:underline`;

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  /** What the counselor came to do. One per screen. */
  primary: `${BASE} bg-action px-5 text-on-action hover:bg-action-hover`,
  secondary: `${BASE} border border-field px-4.5 hover:bg-hover`,
  /** The main action where it sits on green. */
  onGreen: `${BASE} bg-white px-5 text-[#171a18] hover:bg-[#eef1ec]`,
  danger: `${BASE} bg-[#b93620] px-5 text-white hover:bg-[#9c2b18]`,
  /** Adds to or edits the section it sits in. */
  quiet: `${TEXT} text-link`,
  quietDanger: `${TEXT} text-danger`,
};

// Phones zoom in on inputs with text smaller than 16px.
export const fieldStyle = `block ${HEIGHT} w-full min-w-0 rounded-field border border-field bg-card px-3.5 text-body text-ink placeholder:text-muted pointer-coarse:text-base`;

export const selectStyle = `${fieldStyle} select-arrow cursor-pointer`;

export const checkboxStyle = "check-circle size-5 flex-none cursor-pointer pointer-coarse:size-6";

export const cardStyle = "rounded-card bg-card p-6 max-md:p-5";
