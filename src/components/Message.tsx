/** A short explanation in place of content, with a way forward. */
export function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-start justify-center px-4 py-10">
      <div className="flex max-w-md flex-col items-center gap-3 rounded-panel bg-white px-8 py-10 text-center">
        <h2 className="text-[22px] font-medium tracking-[-0.02em]">{title}</h2>
        <p className="text-muted">{text}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </div>
  );
}
