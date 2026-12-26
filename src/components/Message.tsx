import { cardStyle } from "./buttonStyles";

/** A short explanation in place of content, with a way forward. */
export function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-3 pt-[14vh] pb-10"><div className={cardStyle}>
      <h2 className="text-title font-medium">{title}</h2>
      <p className="mt-1 text-muted">{text}</p>
      <div className="mt-5 flex flex-wrap gap-2.5">{children}</div>
    </div></div>
  );
}
