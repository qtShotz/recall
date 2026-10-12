"use client";

import Link from "next/link";
import { Bell, QrCode, Search, Settings } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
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

/** Cold-open cascade: `--i` sets the stagger (globals.css, [data-opening] .reveal). Inline, so Tailwind needn't know the values. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

const iconButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-ink shadow-card ring-1 ring-line/60 hover:ring-line";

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
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-4">
      <header className="reveal flex items-center justify-between gap-2" style={at(0)}>
        <h1 className="text-[34px]">People</h1>
        <div className="flex items-center gap-2">
          {/* MOCK: offset added so the demo reads like an established notebook. */}
          {people.length > 0 && (
            <span className="whitespace-nowrap rounded-full bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand-dark">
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
          <label className="reveal relative block" style={at(1)}>
            <span className="sr-only">Search people</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a name, place or interest"
              className="h-12 w-full rounded-full bg-card pl-12 pr-4 shadow-card ring-1 ring-line/60 text-base text-ink placeholder:text-muted"
            />
          </label>

          <div className="reveal fade-x -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" style={at(2)}>
            {chips.map((c) => (
              <Chip key={c.id} label={c.label} active={chip === c.id} onClick={() => setChip(c.id)} />
            ))}
          </div>

          {!filtering && (
            <>
              {reminders.map((r) => (
                <ReminderBanner key={r.id} reminder={r} onDismiss={() => void dismiss(r.id)} />
              ))}
              <div className="reveal empty:hidden" style={at(3)}>
                <ReachOutBanner due={due} />
              </div>
              <div className="reveal empty:hidden" style={at(4)}>
                <HeadsUpCard person={recap.candidates[0]?.person} event={recap.event} />
              </div>
              <div className="reveal" style={at(5)}>
                <PlanSomethingCard />
              </div>
            </>
          )}

          <section className="reveal flex flex-col gap-2" style={at(6)}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-dark/80">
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
              <ul className="divide-y divide-line/70 rounded-card bg-card shadow-card ring-1 ring-line/60">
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
