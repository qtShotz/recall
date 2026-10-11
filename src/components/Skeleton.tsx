/**
 * Grey placeholder blocks shown while the local store loads (a few ms, but
 * the frame should never be blank). `aria-busy` tells screen readers to wait.
 */
export function Skeleton({ kind = "page" }: { kind?: "page" | "profile" | "list" }) {
  const block = "animate-pulse rounded-card bg-line/70";
  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-6 pt-6" aria-busy="true" aria-label="Loading">
      {kind === "profile" ? (
        <>
          <div className={`${block} mx-auto mt-10 size-[84px] rounded-full`} />
          <div className={`${block} mx-auto h-8 w-48`} />
          <div className={`${block} mx-auto h-4 w-56`} />
          <div className={`${block} mt-2 h-12`} />
          <div className={`${block} h-28`} />
          <div className={`${block} h-24`} />
        </>
      ) : (
        <>
          <div className={`${block} h-10 w-40`} />
          <div className={`${block} h-12`} />
          <div className={`${block} h-24`} />
          <div className={`${block} h-16`} />
          <div className={`${block} h-16`} />
          {kind === "list" && <div className={`${block} h-16`} />}
        </>
      )}
    </main>
  );
}
