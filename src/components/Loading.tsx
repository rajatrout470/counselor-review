/** Grey panels in the shape of the page that is about to appear. */
export function Loading({ layout = "page" }: { layout?: "page" | "review" }) {
  const panel = "animate-pulse rounded-panel bg-white/70 motion-reduce:animate-none";
  return (
    <div role="status" className="w-full flex-1">
      <span className="sr-only">Loading your students…</span>
      {layout === "review" ? (
        <div className="flex gap-5 px-3 pb-3 md:px-7 md:pb-7 lg:h-[calc(100dvh-80px)]">
          <div className={`${panel} h-[70dvh] flex-1 lg:h-full lg:max-w-[400px]`} />
          <div className={`${panel} flex-1 max-lg:hidden`} />
        </div>
      ) : (
        <div className="mx-auto flex max-w-[1536px] flex-col gap-5 px-4 pb-8 md:px-7">
          <div className="my-2 h-[84px] w-72 max-w-full animate-pulse rounded-3xl bg-white/70 motion-reduce:animate-none" />
          <div className="grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((n) => <div key={n} className={`${panel} h-[300px] max-md:h-40`} />)}
          </div>
          <div className={`${panel} h-80`} />
        </div>
      )}
    </div>
  );
}
