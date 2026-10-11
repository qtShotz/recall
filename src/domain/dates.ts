import type { Closeness, ISODate, Person, Settings } from "./types";

export const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(date: Date | ISODate, days: number): Date {
  const d = new Date(date);
  d.setTime(d.getTime() + days * DAY_MS);
  return d;
}

export function daysAgo(days: number, now: Date = new Date()): ISODate {
  return addDays(now, -days).toISOString();
}

/**
 * Whole days from `now` until `date`; negative when `date` is in the past.
 * Rounded to the nearest day so a 21-day cadence set moments ago reads
 * "in 21 days", and "1.2 days ago" is 1 day, not 2.
 */
export function daysUntil(date: ISODate, now: Date = new Date()): number {
  return Math.round((new Date(date).getTime() - now.getTime()) / DAY_MS);
}

/** Whole days since `date`; negative when `date` is in the future. */
export function daysSince(date: ISODate, now: Date = new Date()): number {
  return -daysUntil(date, now);
}

/** A person is due when their next reach-out date is now or in the past. */
export function isDue(person: Pick<Person, "nextReachOutAt">, now: Date = new Date()): boolean {
  return new Date(person.nextReachOutAt).getTime() <= now.getTime();
}

/** Due within the next `withinDays` days (inclusive) but not yet due. */
export function isDueSoon(
  person: Pick<Person, "nextReachOutAt">,
  withinDays = 3,
  now: Date = new Date(),
): boolean {
  const d = daysUntil(person.nextReachOutAt, now);
  return d >= 0 && d <= withinDays && !isDue(person, now);
}

export function cadenceFor(closeness: Closeness, settings: Settings): number {
  return settings.cadenceByCloseness[closeness] ?? settings.defaultCadenceDays;
}

/** Next reach-out after contact happens `now`: now + the person's cadence. */
export function nextReachOutAfterContact(
  person: Pick<Person, "cadenceDays">,
  now: Date = new Date(),
): ISODate {
  return addDays(now, person.cadenceDays).toISOString();
}

/** Sorts due people first (most overdue at the top), then by soonest due. */
export function sortByDue<T extends Pick<Person, "nextReachOutAt">>(people: T[]): T[] {
  return [...people].sort(
    (a, b) => new Date(a.nextReachOutAt).getTime() - new Date(b.nextReachOutAt).getTime(),
  );
}

/** "Oct 4" style date for list rows. */
export function formatShortDate(date: ISODate): string {
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** "Sat, Oct 4" style date. */
export function formatLongDate(date: ISODate): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** "today", "yesterday", "5 days ago", "2 weeks ago", "3 months ago". */
export function relativePast(date: ISODate, now: Date = new Date()): string {
  const d = daysSince(date, now);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 14) return `${d} days ago`;
  if (d < 60) return `${Math.round(d / 7)} weeks ago`;
  return `${Math.round(d / 30)} months ago`;
}

/** "every week", "every 2 weeks", "every month", "every 45 days". */
export function cadenceLabel(days: number): string {
  if (days === 7) return "every week";
  if (days % 7 === 0 && days <= 28) return `every ${days / 7} weeks`;
  if (days === 30 || days === 31) return "every month";
  return `every ${days} days`;
}

/** "Thu" style weekday. */
export function formatWeekday(date: ISODate): string {
  return new Date(date).toLocaleDateString("en-US", { weekday: "short" });
}

/** Human-readable relative label: "Due today", "3 days overdue", "Due in 5 days". */
export function dueLabel(person: Pick<Person, "nextReachOutAt">, now: Date = new Date()): string {
  const d = daysUntil(person.nextReachOutAt, now);
  if (d === 0) return "Due today";
  if (d < 0) return `${-d} day${d === -1 ? "" : "s"} overdue`;
  return `Due in ${d} day${d === 1 ? "" : "s"}`;
}
