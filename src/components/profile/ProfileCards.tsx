import Link from "next/link";
import { Check, ChevronRight, Lock } from "lucide-react";
import { cadenceLabel, dueLabel, formatLongDate } from "@/domain/dates";
import type { Connection } from "@/domain/profile";
import { resolveLink } from "@/domain/profile";
import type { Link as PersonLink, OpenLoop, Person } from "@/domain/types";
import { Avatar } from "../Avatar";

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-card bg-card shadow-card ring-1 ring-line/60 p-4 ${className}`}>{children}</section>
  );
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`mb-2 text-xs font-bold uppercase tracking-wider text-brand-dark/80 ${className}`}>
      {children}
    </h2>
  );
}

/** Things you promised. Open ones are amber; tap the circle to close one. */
export function OpenLoopsCard({
  loops,
  onClose,
}: {
  loops: OpenLoop[];
  onClose: (id: string) => void;
}) {
  const open = loops.filter((l) => !l.doneAt);
  if (open.length === 0) return null;
  return (
    <section className="rounded-card bg-amber-tint p-4">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-text">
        Open {open.length === 1 ? "loop" : "loops"}
      </h2>
      <ul className="flex flex-col gap-2">
        {open.map((l) => (
          <li key={l.id} className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => onClose(l.id)}
              aria-label={`Mark done: ${l.text}`}
              className="-my-1 -ml-1 flex size-11 shrink-0 items-center justify-center rounded-full text-amber-text hover:bg-amber/40"
            >
              <span className="flex size-6 items-center justify-center rounded-full border-2 border-amber-text">
                <Check aria-hidden className="size-3.5 opacity-0 hover:opacity-100" />
              </span>
            </button>
            <p className="text-base leading-snug">{l.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NextReachOutCard({
  person,
  opener,
  now,
}: {
  person: Person;
  opener?: string;
  now: Date;
}) {
  const when = dueLabel(person, now).replace(/^Due /, "").replace(/^Due today$/i, "today");
  return (
    <section className="rounded-card bg-amber-tint p-4">
      <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-wider text-amber-text">
        <span className="truncate">Next reach-out</span>
        <span className="shrink-0 rounded-full bg-amber px-2 py-0.5 text-[11px]" title={cadenceLabel(person.cadenceDays)}>
          {when}
        </span>
      </div>
      <p className="text-base leading-snug">
        {opener ?? `Say hi to ${person.name.split(" ")[0]} and see what they're up to.`}
      </p>
    </section>
  );
}

export function HowYouMetCard({
  person,
  introducedBy,
}: {
  person: Person;
  introducedBy?: Person;
}) {
  return (
    <Card>
      <Label>How you met</Label>
      <p className="text-base">
        {formatLongDate(person.metAt)} · {person.howMet}
        {person.place.label && !person.howMet.includes(person.place.label)
          ? `, ${person.place.label}`
          : ""}
      </p>
      {introducedBy && (
        <p className="mt-1 text-base">
          Introduced by{" "}
          <Link
            href={`/people/${introducedBy.id}`}
            className="font-bold text-brand underline-offset-2 hover:underline"
          >
            {introducedBy.name}
          </Link>
        </p>
      )}
    </Card>
  );
}

export function InterestsCard({ person, shared }: { person: Person; shared: string[] }) {
  if (person.interests.length === 0) return null;
  const isShared = (i: string) => shared.includes(i);
  const sorted = [...person.interests].sort((a, b) => Number(isShared(b)) - Number(isShared(a)));
  return (
    <Card>
      <Label>
        Interests{shared.length > 0 ? ` · ${shared.length} you share` : ""}
      </Label>
      <ul className="flex flex-wrap gap-2">
        {sorted.map((i) => (
          <li
            key={i}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              isShared(i) ? "bg-brand text-white" : "bg-background text-ink"
            }`}
          >
            {i.charAt(0).toUpperCase() + i.slice(1)}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function NotesCard({ notes }: { notes: string }) {
  return (
    <Card>
      <Label className="flex items-center gap-1.5">
        <Lock aria-hidden className="size-3.5" />
        Private notes · only you
      </Label>
      {notes.trim() ? (
        <p className="whitespace-pre-line text-base">{notes}</p>
      ) : (
        <p className="text-base text-muted">No notes yet. Tap “Add note” to remember something.</p>
      )}
    </Card>
  );
}

export function OwnWordsCard({ bio }: { bio: string }) {
  return (
    <Card>
      <Label>In their own words</Label>
      <p className="text-base">{bio}</p>
    </Card>
  );
}

export function FindThemCard({ name, links }: { name: string; links: PersonLink[] }) {
  if (links.length === 0) return null;
  const first = name.split(" ")[0];
  return (
    <Card className="p-0">
      <Label className="px-4 pt-4">Find them · shared by {first}</Label>
      <ul className="divide-y divide-line/70">
        {links.map((l, idx) => {
          const r = resolveLink(l);
          return (
            <li key={`${l.kind}-${idx}`}>
              <a
                href={r.href}
                target={r.external ? "_blank" : undefined}
                rel={r.external ? "noopener noreferrer" : undefined}
                className="flex min-h-12 items-center gap-3 px-4 py-3 hover:bg-background/60"
              >
                <span className="w-20 shrink-0 font-bold">{r.label}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{r.display}</span>
                <span className="inline-flex items-center font-bold text-brand">
                  {r.action}
                  <ChevronRight aria-hidden className="size-4" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function AlsoConnected({ connections }: { connections: Connection[] }) {
  if (connections.length === 0) return null;
  return (
    <div className="flex items-center gap-3 px-1">
      <span className="text-base text-muted">Also connected to</span>
      <ul className="flex items-center gap-2">
        {connections.slice(0, 5).map(({ person, reason }) => (
          <li key={person.id}>
            <Link
              href={`/people/${person.id}`}
              aria-label={`${person.name} — ${reason}`}
              title={`${person.name} — ${reason}`}
              className="block rounded-full"
            >
              <Avatar name={person.name} size="sm" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
