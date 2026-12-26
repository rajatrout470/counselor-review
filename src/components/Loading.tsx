const BAR = "rounded-full bg-hover";
const CARD = "rounded-card bg-card px-6 py-4";

function Rows({ count }: { count: number }) {
  return Array.from({ length: count }, (_, n) => (
    <div key={n} className="flex flex-col gap-2 border-b border-line py-3.5">
      <div className={`${BAR} h-3.5 w-2/5`} />
      <div className={`${BAR} h-3 w-3/5`} />
    </div>
  ));
}

/** The outline of the page that is about to appear, so nothing jumps when it does. */
export function Loading({ layout = "page" }: { layout?: "page" | "review" }) {
  return (
    <div role="status" className="w-full flex-1 animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading your students…</span>
      {layout === "review" ? (
        <div className="mx-auto flex max-w-[1440px] gap-4 px-3 pt-4 pb-6 md:px-6 lg:h-[calc(100dvh-72px)] lg:*:overflow-hidden">
          <div className={`${CARD} flex-1 lg:max-w-[340px]`}><Rows count={9} /></div>
          <div className={`${CARD} flex-1 max-lg:hidden`}>
            <div className={`${BAR} h-6 w-56`} />
            <div className={`${BAR} mt-3 mb-10 h-3.5 w-80`} />
            <Rows count={6} />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1440px] px-3 pt-8 pb-6 md:px-6">
          <div className="mb-6 h-12 w-72 max-w-full rounded-full bg-card" />
          <div className={CARD}><Rows count={8} /></div>
        </div>
      )}
    </div>
  );
}
