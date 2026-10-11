import Link from "next/link";
import { ArrowLeft, Hammer } from "lucide-react";

/** Placeholder for screens that arrive in a later prompt. Never a dead click. */
export function ComingNext({ title, note }: { title: string; note?: string }) {
  return (
    <main className="flex flex-1 flex-col px-5 py-6">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 self-start rounded-full text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-5" />
        Back to People
      </Link>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand-dark">
          <Hammer aria-hidden className="size-7" />
        </span>
        <div>
          <h1 className="text-2xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">Coming next.{note ? ` ${note}` : ""}</p>
        </div>
      </div>
    </main>
  );
}
