import type { ComponentProps } from "react";

type Props = ComponentProps<"h1"> & { as?: "h1" | "h2" | "h3" };

/** Names a page, a window or a student. One per view. */
export function Title({ as: Tag = "h1", className = "", ...props }: Props) {
  return <Tag className={`text-title font-medium text-balance ${className}`} {...props} />;
}

/** Names a card or a section inside one. */
export function Heading({ as: Tag = "h2", className = "", ...props }: Props) {
  return <Tag className={`text-heading font-medium ${className}`} {...props} />;
}
