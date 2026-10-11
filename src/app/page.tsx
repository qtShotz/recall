"use client";

import Link from "next/link";
import { Bell, QrCode, Search, Settings } from "lucide-react";
import { useMemo, useState } from "react";
import { Chip } from "@/components/Chip";
import { NoPeopleYet, NoResults } from "@/components/EmptyState";
import { MockBadge } from "@/components/MockBadge";
import { PersonRow } from "@/components/PersonRow";
import { SettingsSheet } from "@/components/SettingsSheet";
import {
  HeadsUpCard,
  PlanSomethingCard,
  ReachOutBanner,
  ReminderBanner,
} from "@/components/PromoCards";
import { DEMO_MET_OFFSET } from "@/config";
import { buildChips, filterPeople, sortByMetAt, type ChipId } from "@/domain/peopleFilters";
import { useNotifications, usePeople, useRecap, useReminders } from "@/hooks";

/** Cold-open cascade: index sets the stagger (globals.css, [data-opening] .reveal). */
const reveal = (i: number) => `reveal [--i:${i}]`;

const iconButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:border-muted";

export default function PeoplePage() {
  const { people, due, loaded, now } = usePeople();
  const { reminders, dismiss } = useReminders();
  const { count: alerts } = useNotifications();
  const recap = useRecap();
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState<ChipId>("all");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const chips = useMemo(() => buildChips(people), [people]);
  const visible = useMemo(
    () => sortByMetAt(filterPeople(people, query, chip, now)),
    [people, query, chip, now],
  );
  const filtering = query.trim() !== "" || chip !== "all";

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-6 pt-6">
      <header className={`${reveal(0)} flex items-center justify-between gap-2`}>
        <h1 className="text-4xl">People</h1>
        <div className="flex items-center gap-2">
          {/* MOCK: offset added so the demo reads like an established notebook. */}
          {people.length > 0 && (
            <span className="whitespace-nowrap text-sm text-muted">
              {people.length + DEMO_MET_OFFSET} met <MockBadge compact what="the count is padded" />
            </span>
          )}
          <Link
            href="/notifications"
            aria-label={alerts > 0 ? `${alerts} notifications` : "Notifications"}
            className={`relative ${iconButton}`}
          >
            <Bell aria-hidden className="size-5" />
            {alerts > 0 && (
              <span
                aria-hidden
                className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber px-1 text-[11px] font-bold text-amber-text"
              >
                {alerts}
              </span>
            )}
          </Link>
          <Link href="/add-me" aria-label="Show my QR code so someone can add themselves" className={iconButton}>
            <QrCode aria-hidden className="size-5" />
          </Link>
          <button type="button" aria-label="Settings and demo menu" onClick={() => setSettingsOpen(true)} className={iconButton}>
            <Settings aria-hidden className="size-5" />
          </button>
        </div>
      </header>
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {loaded && people.length === 0 ? (
        <NoPeopleYet />
      ) : (
        <>
          <label className={`${reveal(1)} relative block`}>
            <span className="sr-only">Search people</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a name, place or interest"
              className="h-12 w-full rounded-full border border-line bg-card pl-12 pr-4 text-base text-ink placeholder:text-muted"
            />
          </label>

          <div className={`${reveal(2)} -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]`}>
            {chips.map((c) => (
              <Chip key={c.id} label={c.label} active={chip === c.id} onClick={() => setChip(c.id)} />
            ))}
          </div>

          {!filtering && (
            <>
              {reminders.map((r) => (
                <ReminderBanner key={r.id} reminder={r} onDismiss={() => void dismiss(r.id)} />
              ))}
              <div className={`${reveal(3)} empty:hidden`}>
                <ReachOutBanner due={due} />
              </div>
              <div className={`${reveal(4)} empty:hidden`}>
                <HeadsUpCard person={recap.candidates[0]?.person} event={recap.event} />
              </div>
              <div className={reveal(5)}>
                <PlanSomethingCard />
              </div>
            </>
          )}

          <section className={`${reveal(6)} flex flex-col gap-2`}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              {filtering ? `${visible.length} ${visible.length === 1 ? "match" : "matches"}` : "Recently met"}
            </h2>
            {visible.length === 0 ? (
              <NoResults
                query={query || chips.find((c) => c.id === chip)?.label || ""}
                onClear={() => {
                  setQuery("");
                  setChip("all");
                }}
              />
            ) : (
              <ul className="divide-y divide-line rounded-card border border-line bg-card">
                {visible.map((p) => (
                  <PersonRow key={p.id} person={p} now={now} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}
