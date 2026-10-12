import Link from "next/link";
import { Bell, ChevronRight, Clock, Plus, X } from "lucide-react";
import type { AppReminder, Person } from "@/domain/types";
import { firstName, joinNames } from "@/domain/peopleFilters";
import { Avatar } from "./Avatar";
import { MockBadge } from "./MockBadge";

const chevron = <ChevronRight aria-hidden className="size-5 shrink-0 opacity-70" />;

export function ReachOutBanner({ due }: { due: Person[] }) {
  if (due.length === 0) return null;
  const names = joinNames(due.slice(0, 3).map((p) => firstName(p.name)));
  return (
    <Link
      href={`/people/${due[0].id}/nudge`}
      className="flex items-center gap-4 rounded-card bg-amber-tint p-4 text-amber-text hover:brightness-[0.98]"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-amber">
        <Bell aria-hidden className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-base font-bold text-ink">
          {due.length} {due.length === 1 ? "person" : "people"} to reach out to
        </span>
        <span className="block text-sm">
          {names} {due.length === 1 ? "is" : "are"} due this week
        </span>
      </span>
      {chevron}
    </Link>
  );
}

/** MOCK: a general in-app reminder, e.g. "Finish your mixer notes" at 9 PM. */
export function ReminderBanner({
  reminder,
  onDismiss,
}: {
  reminder: AppReminder;
  onDismiss: () => void;
}) {
  const when = new Date(reminder.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return (
    <div className="flex items-center gap-3 rounded-card bg-card shadow-card ring-1 ring-line/60 p-3 pl-4">
      <Clock aria-hidden className="size-5 shrink-0 text-brand" />
      <Link href={reminder.href ?? "/"} className="min-w-0 flex-1 text-sm">
        <span className="font-bold">{reminder.title}</span>
        <span className="text-muted"> · {when}</span>
      </Link>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss reminder"
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-background hover:text-ink"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}

/** MOCK: the event is the demo calendar entry from domain/recap. */
export function HeadsUpCard({
  person,
  event,
}: {
  person: Person | undefined;
  event: { title: string; minutesAway: number };
}) {
  if (!person) return null;
  return (
    <Link
      href="/recap"
      className="flex items-center gap-4 rounded-card bg-ink p-4 text-white hover:brightness-110"
    >
      <Avatar name={person.name} size="lg" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold uppercase tracking-wider text-[#5ED1BE]">
          Heads up · in {event.minutesAway} min <MockBadge what="a fixed demo calendar event" />
        </span>
        <span className="block font-heading text-lg font-bold leading-tight">
          {firstName(person.name)} is likely at {event.title.toLowerCase()}
        </span>
      </span>
      {chevron}
    </Link>
  );
}

export function PlanSomethingCard() {
  return (
    <Link
      href="/gather"
      className="flex items-center gap-4 rounded-card bg-card shadow-card ring-1 ring-line/60 p-4 hover:border-muted"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
        <Plus aria-hidden className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-base font-bold">Plan something</span>
        <span className="block text-sm text-muted">Find people who&apos;d click and invite them</span>
      </span>
      <span className="text-muted">{chevron}</span>
    </Link>
  );
}
