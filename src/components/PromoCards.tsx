import Link from "next/link";
import { Bell, ChevronRight, Plus } from "lucide-react";
import type { Person } from "@/domain/types";
import { firstName, joinNames } from "@/domain/peopleFilters";
import { Avatar } from "./Avatar";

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

export function HeadsUpCard({ person }: { person: Person | undefined }) {
  if (!person) return null;
  // MOCK: a real recap would come from calendar + location. For the demo we
  // guess the person is at a club tied to their first interest.
  const where = person.interests[0] ? `${person.interests[0]} club` : "campus";
  return (
    <Link
      href="/recap"
      className="flex items-center gap-4 rounded-card bg-ink p-4 text-white hover:bg-[#1b2435]"
    >
      <Avatar name={person.name} size="lg" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold uppercase tracking-wider text-[#5ED1BE]">
          Heads up · in 10 min
        </span>
        <span className="block font-heading text-lg font-bold leading-tight">
          {firstName(person.name)} is likely at {where}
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
      className="flex items-center gap-4 rounded-card border border-line bg-card p-4 hover:border-muted"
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
