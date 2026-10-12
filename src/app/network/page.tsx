"use client";

import Link from "next/link";
import { ChevronRight, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { toast } from "@/components/Toast";
import { NetworkGraph } from "@/components/network/NetworkGraph";
import { CLUSTERS, clusterOf } from "@/domain/graph";
import { firstName } from "@/domain/peopleFilters";
import { useIntros } from "@/hooks";

const placeLabel = (label: string) => label.replace(/\s*\(.*\)$/, "").toLowerCase();

export default function NetworkPage() {
  const { graph, suggestions, people, loaded, dismiss } = useIntros();
  const [selected, setSelected] = useState<string | null>(null);
  const picked = people.find((p) => p.id === selected);
  const top = suggestions[0];

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-4">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="text-[34px]">Network</h1>
        <ul className="flex items-center gap-3 text-sm text-muted" aria-label="Clusters">
          {CLUSTERS.map((c) => (
            <li key={c.key} className="flex items-center gap-1.5">
              <span aria-hidden className="size-3 rounded-full" style={{ background: c.bg }} />
              {c.label}
            </li>
          ))}
        </ul>
      </header>

      <div className="relative -mx-2 flex flex-1 items-center justify-center" aria-busy={!loaded}>
        {loaded && people.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">
            Capture a few people and your network appears here.
          </p>
        ) : (
          <NetworkGraph graph={graph} selectedId={selected} onSelect={setSelected} />
        )}

        {picked && (
          <div
            role="dialog"
            aria-label={picked.name}
            className="absolute inset-x-2 bottom-2 flex items-center gap-3 rounded-card bg-card shadow-card ring-1 ring-line/60 p-3 shadow-lg"
          >
            <Avatar name={picked.name} size="md" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-heading text-base font-bold">{picked.name}</span>
              <span className="block truncate text-sm text-muted">
                {CLUSTERS.find((c) => c.key === clusterOf(picked))?.label} · {picked.place.label}
              </span>
            </span>
            <Link
              href={`/people/${picked.id}`}
              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-ink px-4 text-sm font-medium text-white"
            >
              View profile
              <ChevronRight aria-hidden className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close"
              className="-mr-1 flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-background"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </div>

      {top ? (
        <section className="rounded-card bg-card shadow-card ring-1 ring-line/60 p-4">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-text">
            <Sparkles aria-hidden className="size-4" />
            Possible intro
          </h2>
          <p className="mt-1.5 text-base leading-snug">
            <strong>{firstName(top.a.name)}</strong> ({placeLabel(top.a.place.label)}) and{" "}
            <strong>{firstName(top.b.name)}</strong> ({placeLabel(top.b.place.label)}) both love{" "}
            {top.interest}, and they have never met.
          </p>
          <div className="mt-3 flex gap-2">
            <Link
              href={`/intro/${top.a.id}/${top.b.id}`}
              className="inline-flex min-h-13 flex-[1.6] items-center justify-center rounded-full bg-ink text-base font-bold text-white"
            >
              Suggest an intro
            </Link>
            <button
              type="button"
              onClick={() => void dismiss(top.a.id, top.b.id).then(() => toast("Hidden. You can suggest it from a profile later."))}
              className="inline-flex min-h-13 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-base font-bold"
            >
              Not now
            </button>
          </div>
          <p className="mt-2 text-sm text-muted">
            Both are asked first. Nothing is shared unless they say yes.
          </p>
        </section>
      ) : (
        loaded && (
          <p className="rounded-card bg-card/70 ring-1 ring-line/50 px-4 py-5 text-center text-sm text-muted">
            No new intros to suggest right now.
          </p>
        )
      )}
    </main>
  );
}
