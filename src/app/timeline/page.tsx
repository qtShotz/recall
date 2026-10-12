"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { AvatarStack } from "@/components/AvatarStack";
import { Avatar } from "@/components/Avatar";
import { RANGE_DAYS, timelineDays, type TimelineRange } from "@/domain/places";
import { firstName, joinNames } from "@/domain/peopleFilters";
import { usePeople } from "@/hooks";

const RANGES: { key: TimelineRange; label: string }[] = [
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "semester", label: "Semester" },
];

/** useSearchParams() needs a Suspense boundary to prerender. */
export default function TimelinePage() {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <TimelineScreen />
    </Suspense>
  );
}

function TimelineScreen() {
  const { people, now, loaded } = usePeople();
  const params = useSearchParams();
  const router = useRouter();
  const place = params.get("place") ?? undefined;
  const [range, setRange] = useState<TimelineRange>(place ? "semester" : "week");

  const byName = (id: string) => people.find((p) => p.id === id)?.name;
  const days = useMemo(
    () => timelineDays(people, range, now, byName, place),
    // byName derives from people
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [people, range, now, place],
  );

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-4">
      <h1 className="text-[34px]">Timeline</h1>

      <div role="radiogroup" aria-label="Range" className="flex rounded-2xl bg-[#E8EBF1] p-1">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            role="radio"
            aria-checked={range === r.key}
            onClick={() => setRange(r.key)}
            className={`min-h-11 flex-1 rounded-xl text-base font-medium transition-colors ${
              range === r.key ? "bg-card font-bold text-ink shadow-sm" : "text-muted"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {place && (
        <div className="flex items-center justify-between gap-3 rounded-card bg-brand-tint px-4 py-2 text-brand-dark">
          <span className="text-base">
            Only <strong>{place}</strong>
          </span>
          <button
            type="button"
            onClick={() => router.replace("/timeline")}
            aria-label="Show all places"
            className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-brand/10"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}

      {loaded && days.length === 0 ? (
        <p className="rounded-card bg-card/70 ring-1 ring-line/50 px-4 py-8 text-center text-sm text-muted">
          No one met {place ? `at ${place}` : ""} in the last {RANGE_DAYS[range]} days.
        </p>
      ) : (
        <ol className="relative flex flex-col gap-6 pl-8">
          <span aria-hidden className="absolute bottom-2 left-[7px] top-3 w-0.5 bg-line" />
          {days.map((day) => (
            <li key={day.key} className="relative">
              <span
                aria-hidden
                className={`absolute -left-8 top-1 size-4 rounded-full ring-4 ring-background ${
                  day.isToday ? "bg-brand" : "bg-[#9AA3B5]"
                }`}
              />
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <h2 className="text-xl">{day.label}</h2>
                <span className="truncate text-base text-muted">{day.placeLabel}</span>
              </div>
              <div className="flex flex-col gap-2">
                {day.entries.map((entry) =>
                  entry.people.length === 1 ? (
                    <Link
                      key={entry.place + entry.people[0].id}
                      href={`/people/${entry.people[0].id}`}
                      className="flex min-h-14 items-center gap-3.5 rounded-card bg-card shadow-card ring-1 ring-line/60 px-4 py-3.5 hover:border-muted"
                    >
                      <Avatar name={entry.people[0].name} size="lg" />
                      <span className="min-w-0">
                        <span className="block truncate font-heading text-lg font-bold">
                          {entry.people[0].name}
                        </span>
                        <span className="block truncate text-base text-muted">{entry.event}</span>
                      </span>
                    </Link>
                  ) : (
                    <div
                      key={entry.place + entry.people[0].id}
                      className="rounded-card bg-card shadow-card ring-1 ring-line/60 px-4 py-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <AvatarStack names={entry.people.map((p) => p.name)} size="lg" />
                        <span className="min-w-0">
                          <span className="block truncate font-heading text-lg font-bold">
                            {joinNames(entry.people.map((p) => firstName(p.name)))}
                          </span>
                          <span className="block truncate text-base text-muted">{entry.event}</span>
                        </span>
                      </div>
                      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Open a profile">
                        {entry.people.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={`/people/${p.id}`}
                              className="inline-flex min-h-11 items-center rounded-full border border-line bg-background px-4 text-sm font-medium hover:border-muted"
                            >
                              {firstName(p.name)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
