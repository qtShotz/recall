"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { AvatarStack } from "@/components/AvatarStack";
import { BottomSheet } from "@/components/BottomSheet";
import { Skeleton } from "@/components/Skeleton";
import { toast } from "@/components/Toast";
import { firstName, joinNames } from "@/domain/peopleFilters";
import { RECAP_MODES, easyOpeners, recapBullets, recapSubtitle } from "@/domain/recap";
import { usePeople, useRecap } from "@/hooks";
import { ME, services } from "@/services";
import { MockBadge } from "@/components/MockBadge";

export default function RecapPage() {
  const router = useRouter();
  const { event, candidates, loaded, mode, setMode } = useRecap();
  const { people, now } = usePeople();
  const [index, setIndex] = useState(0);
  const [modeSheet, setModeSheet] = useState(false);

  if (!loaded) return <Skeleton kind="page" />;

  // Clamp: the list can shrink (mode change, deletion) after the index was set.
  const at = Math.min(index, Math.max(0, candidates.length - 1));
  const current = candidates[at];
  const others = candidates.filter((_, i) => i !== at).map((c) => c.person);
  const next = () => {
    if (at + 1 < candidates.length) setIndex(at + 1);
    else router.push("/");
  };

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <header className="flex items-center gap-2">
        <Link href="/" aria-label="Back to People" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[28px]">Heads up</h1>
      </header>

      {!current ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="font-heading text-lg font-bold">
            {mode === "never" ? "Recaps are off" : "Nobody to recap right now"}
          </p>
          <p className="text-sm text-muted">
            {mode === "never"
              ? "Turn them on below to see who you're about to run into."
              : `Nothing matches ${event.title} at the ${event.place}.`}
          </p>
        </div>
      ) : (
        <>
          <section className="rounded-card bg-ink px-4 py-3.5 text-white">
            {/* MOCK: fixed demo calendar event. */}
            <p className="text-xs font-bold uppercase tracking-wider text-[#5ED1BE]">
              {event.title} · {event.place} · in {event.minutesAway} min <MockBadge what="a fixed demo calendar event" />
            </p>
            <div className="mt-2 flex items-center gap-3">
              <Avatar name={current.person.name} size="lg" />
              <div className="min-w-0">
                <h2 className="truncate text-2xl leading-tight text-white">{current.person.name}</h2>
                <p className="text-base text-[#A9B2C3]">{recapSubtitle(current)}</p>
              </div>
            </div>
          </section>

          <section className="rounded-card bg-card shadow-card ring-1 ring-line/60 px-4 py-3">
            <h2 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-brand-dark/80">Quick recap</h2>
            <ul className="flex flex-col gap-1.5">
              {recapBullets(
                current.person,
                people.find((p) => p.id === current.person.introducedById)?.name,
                event,
              ).map((b) => (
                <li key={b} className="flex gap-3 text-base leading-snug">
                  <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-brand" />
                  {b}
                </li>
              ))}
            </ul>
          </section>

          {current.person.openLoops?.filter((l) => !l.doneAt).map((loop) => (
            <section key={loop.id} className="rounded-card bg-amber-tint px-4 py-3">
              <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-amber-text">Open loop</h2>
              <p className="text-base leading-snug">{loop.text}</p>
            </section>
          ))}

          <section>
            <h2 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-brand-dark/80">Easy openers</h2>
            <ul className="fade-x -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none]">
              {easyOpeners(current.person, ME.interests, now).map((o) => (
                <li key={o}>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await services.messaging.copy(o);
                      toast(ok ? "Copied" : "Couldn't copy on this device");
                    }}
                    className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-brand-tint px-4 text-base font-medium text-brand-dark"
                  >
                    {o}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {others.length > 0 && (
            <section className="flex items-center gap-3 rounded-card bg-card shadow-card ring-1 ring-line/60 py-1.5 pl-4 pr-3">
              <AvatarStack names={others.map((p) => p.name)} max={2} size="sm" />
              <p className="min-w-0 flex-1 text-base text-muted">
                Also likely there: {joinNames(others.map((p) => firstName(p.name)))}
              </p>
              <button type="button" onClick={next} className="inline-flex min-h-11 items-center gap-1 font-bold text-brand">
                See recaps
                <ChevronRight aria-hidden className="size-4" />
              </button>
            </section>
          )}

          <div className="mt-auto flex gap-2">
            <Link
              href={`/people/${current.person.id}`}
              className="inline-flex min-h-13 flex-[1.6] items-center justify-center rounded-full bg-ink text-base font-bold text-white"
            >
              Open profile
            </Link>
            <button
              type="button"
              onClick={next}
              className="inline-flex min-h-13 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-base font-bold"
            >
              Got it
            </button>
          </div>
        </>
      )}

      <div className="flex items-center justify-between">
        <span className="text-base text-muted">Show recaps</span>
        <button
          type="button"
          onClick={() => setModeSheet(true)}
          className="inline-flex min-h-11 items-center gap-1 text-base font-bold"
        >
          {RECAP_MODES.find((m) => m.key === mode)?.label}
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>

      <BottomSheet open={modeSheet} title="Show recaps" onClose={() => setModeSheet(false)}>
        <ul className="flex flex-col gap-2" role="radiogroup" aria-label="When to show recaps">
          {RECAP_MODES.map((m) => (
            <li key={m.key}>
              <button
                type="button"
                role="radio"
                aria-checked={mode === m.key}
                onClick={() => {
                  void setMode(m.key);
                  setIndex(0);
                  setModeSheet(false);
                }}
                className={`flex min-h-12 w-full items-center rounded-2xl border px-4 text-base font-medium ${
                  mode === m.key ? "border-brand bg-brand-tint text-brand-dark" : "border-line bg-card"
                }`}
              >
                {m.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          &ldquo;When nearby&rdquo; also uses your location to surface people whose usual spot is close by.
        </p>
      </BottomSheet>
    </main>
  );
}
