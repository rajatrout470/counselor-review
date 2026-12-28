/*
 * Looks shared by elements that differ too much to share a component.
 * For anything else, use the components in this folder.
 */

/** The width and margins every page shares. */
export const pageWidth = "mx-auto w-full max-w-[1440px] px-3 md:px-6";
export const pageStyle = `${pageWidth} pt-8 pb-6`;

/** Two cards side by side that scroll on their own. The top bar takes the other 64px. */
export const reviewPageStyle = `${pageWidth} flex gap-4 pt-4 pb-6 lg:h-[calc(100dvh-64px)] lg:flex-none`;

export const cardStyle = "rounded-card bg-card p-6 max-md:p-5";

/** A list that opens over the page, and what can be picked from it. */
export const menuStyle = "rounded-card bg-card p-2 text-ink shadow-overlay";
export const menuItemStyle = "flex min-h-control w-full cursor-pointer items-center justify-between gap-3 rounded-row px-3 text-left -outline-offset-2 hover:bg-hover";

/** A link that fills its row in a card. The list needs -mx-2.5 to line up its text. */
export const listLinkStyle = "block rounded-row px-2.5 py-2 -outline-offset-2 hover:bg-hover";

/** Tables line up with the text around them, so the outer cells have no padding. */
export const tableStyle = "isolate w-full border-collapse text-left";
export const headerCellStyle = "border-b border-line py-2 pr-4 text-meta font-normal whitespace-nowrap text-muted last:pr-0";
/**
 * Pointing at a row, or reaching it by keyboard, lights up all of it and a little
 * beyond its text. The first cell draws that, because browsers would lay out
 * anything drawn by the row itself as an extra column.
 */
const highlight =
  "first:before:absolute first:before:-inset-x-3 first:before:inset-y-0 first:before:-z-1 first:before:rounded-row group-hover:first:before:bg-selected group-has-[a:focus-visible]:first:before:bg-selected";
export const cellStyle = `border-b border-line py-3 pr-4 align-top last:pr-0 [tr:last-child>&]:border-b-0 ${highlight}`;
export const rowStyle = "group relative hover:*:border-transparent";
/** On a link in the row's first cell, makes the whole row clickable. */
export const rowLinkStyle = "font-medium after:absolute after:-inset-x-3 after:inset-y-0";
