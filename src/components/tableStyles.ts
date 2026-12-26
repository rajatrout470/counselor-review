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
