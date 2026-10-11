import { daysSince, daysUntil, formatWeekday, isDue } from "./dates";
import type { Person } from "./types";

export type ChipId = "all" | "this-week" | `interest:${string}` | `place:${string}`;

export interface Chip {
  id: ChipId;
  label: string;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * "All", "This week", then one chip per interest or place that at least
 * `minCount` people share, most common first, capped at `max`.
 */
export function buildChips(people: Person[], minCount = 2, max = 4): Chip[] {
  const counts = new Map<ChipId, { label: string; n: number }>();
  const bump = (id: ChipId, label: string) => {
    const cur = counts.get(id);
    counts.set(id, { label, n: (cur?.n ?? 0) + 1 });
  };
  for (const p of people) {
    for (const i of new Set(p.interests.map((x) => x.toLowerCase()))) {
      bump(`interest:${i}`, capitalize(i));
    }
    bump(`place:${p.place.label.toLowerCase()}`, p.place.label);
  }
  const dynamic = [...counts.entries()]
    .filter(([, v]) => v.n >= minCount)
    .sort((a, b) => b[1].n - a[1].n || a[1].label.localeCompare(b[1].label))
    .slice(0, max)
    .map(([id, v]) => ({ id, label: v.label }));
  return [{ id: "all", label: "All" }, { id: "this-week", label: "This week" }, ...dynamic];
}

/** Live search over name, place, interests, bio and how-met, plus the chip. */
export function filterPeople(
  people: Person[],
  query: string,
  chip: ChipId,
  now: Date = new Date(),
): Person[] {
  const q = query.trim().toLowerCase();
  return people.filter((p) => {
    if (chip === "this-week" && daysSince(p.metAt, now) > 7) return false;
    if (chip.startsWith("interest:")) {
      const want = chip.slice("interest:".length);
      if (!p.interests.some((i) => i.toLowerCase() === want)) return false;
    }
    if (chip.startsWith("place:")) {
      if (p.place.label.toLowerCase() !== chip.slice("place:".length)) return false;
    }
    if (!q) return true;
    const hay = [p.name, p.place.label, p.howMet, p.bio ?? "", ...p.interests]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

/** Most recently met first. */
export function sortByMetAt(people: Person[]): Person[] {
  return [...people].sort((a, b) => new Date(b.metAt).getTime() - new Date(a.metAt).getTime());
}

export type RowStatus =
  | { kind: "due" }
  | { kind: "event"; label: string }
  | { kind: "in"; days: number };

/**
 * What to show at the right of a People row: a Due pill, an upcoming life
 * event within a week ("interview Thu"), or "in N days".
 */
export function rowStatus(person: Person, now: Date = new Date()): RowStatus {
  if (isDue(person, now)) return { kind: "due" };
  const upcoming = (person.lifeEvents ?? [])
    .map((e) => ({ e, d: daysUntil(e.date, now) }))
    .filter(({ d }) => d >= 0 && d <= 7)
    .sort((a, b) => a.d - b.d)[0];
  if (upcoming) {
    const keyword =
      upcoming.e.text.match(/\b(interview|birthday|exam|game|show|trip|move|recital)\b/i)?.[1] ??
      "event";
    return { kind: "event", label: `${keyword.toLowerCase()} ${formatWeekday(upcoming.e.date)}` };
  }
  return { kind: "in", days: Math.max(0, daysUntil(person.nextReachOutAt, now)) };
}

/** "Jake and Priya", "Jake, Priya and Marcus", "Jake". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export const firstName = (name: string) => name.split(" ")[0];
