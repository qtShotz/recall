import Link from "next/link";
import { SearchX, UserPlus } from "lucide-react";

export function NoResults({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card bg-card/70 ring-1 ring-line/50 px-6 py-10 text-center">
      <SearchX aria-hidden className="size-8 text-muted" />
      <p className="font-heading text-base font-bold">No one matches &ldquo;{query}&rdquo;</p>
      <p className="text-sm text-muted">Try a name, a place you met, or an interest.</p>
      <button
        type="button"
        onClick={onClear}
        className="mt-1 inline-flex min-h-11 items-center rounded-full bg-card ring-1 ring-line/70 shadow-card px-4 text-sm font-medium"
      >
        Clear search
      </button>
    </div>
  );
}

export function NoPeopleYet() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-tint text-brand-dark">
        <UserPlus aria-hidden className="size-8" />
      </span>
      <div>
        <h2 className="text-xl">No one here yet</h2>
        <p className="mt-1 text-sm text-muted">
          Capture the next person you meet and they&apos;ll show up here, on the map and in your
          timeline.
        </p>
      </div>
      <Link
        href="/capture"
        className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white"
      >
        Capture someone
      </Link>
    </div>
  );
}
