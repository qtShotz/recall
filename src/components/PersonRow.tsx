import Link from "next/link";
import { formatShortDate } from "@/domain/dates";
import { rowStatus } from "@/domain/peopleFilters";
import type { Person } from "@/domain/types";
import { Avatar } from "./Avatar";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function PersonRow({ person, now }: { person: Person; now: Date }) {
  const status = rowStatus(person, now);
  const interest = person.interests[0];
  const subtitle = [
    formatShortDate(person.metAt),
    person.place.label,
    interest ? capitalize(interest) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li>
      <Link
        href={`/people/${person.id}`}
        className="flex min-h-11 items-center gap-3.5 px-4 py-3.5 hover:bg-background/60"
      >
        <Avatar name={person.name} size="md" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-heading text-base font-bold">{person.name}</span>
          <span className="block truncate text-sm text-muted">{subtitle}</span>
        </span>
        {status.kind === "due" ? (
          <span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-amber-text">
            Due
          </span>
        ) : (
          <span className="shrink-0 text-sm text-muted">
            {status.kind === "event" ? status.label : `in ${status.days} days`}
          </span>
        )}
      </Link>
    </li>
  );
}
