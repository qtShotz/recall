import { daysSince, formatLongDate } from "./dates";
import type { Person } from "./types";

/** One map pin: everyone met at the same place. */
export interface PlacePin {
  key: string;
  label: string;
  lat: number;
  lng: number;
  people: Person[];
  /** Distinct days you met someone here. */
  visits: number;
}

const placeKey = (label: string) => label.trim().toLowerCase();
const dayKey = (iso: string) => new Date(iso).toDateString();

/** Groups people by place label; people without coordinates are skipped. */
export function groupByPlace(people: Person[]): PlacePin[] {
  const pins = new Map<string, PlacePin>();
  for (const p of people) {
    if (p.place.lat === undefined || p.place.lng === undefined) continue;
    const key = placeKey(p.place.label);
    const pin = pins.get(key);
    if (pin) pin.people.push(p);
    else pins.set(key, { key, label: p.place.label, lat: p.place.lat, lng: p.place.lng, people: [p], visits: 0 });
  }
  for (const pin of pins.values()) {
    pin.visits = new Set(pin.people.map((p) => dayKey(p.metAt))).size;
    pin.people.sort((a, b) => new Date(b.metAt).getTime() - new Date(a.metAt).getTime());
  }
  return [...pins.values()];
}

export type MapChip = "last-30" | "same-day" | "interest";

export interface MapFilters {
  query: string;
  chip: MapChip | null;
  /** Only used when chip === "interest". */
  interest?: string;
}

/**
 * "Last 30 days": met in the last 30 days. "Same day": everyone met on the
 * most recent day you met anyone (today if that's today). "By interest": has
 * the chosen interest. Search matches name, place or interest.
 */
export function filterMapPeople(people: Person[], f: MapFilters, now: Date): Person[] {
  const q = f.query.trim().toLowerCase();
  let out = people;
  if (f.chip === "last-30") out = out.filter((p) => daysSince(p.metAt, now) <= 30);
  if (f.chip === "same-day" && out.length) {
    const latest = out.reduce((a, b) => (new Date(a.metAt) > new Date(b.metAt) ? a : b));
    const day = dayKey(latest.metAt);
    out = out.filter((p) => dayKey(p.metAt) === day);
  }
  if (f.chip === "interest" && f.interest) {
    const want = f.interest.toLowerCase();
    out = out.filter((p) => p.interests.some((i) => i.toLowerCase() === want));
  }
  if (q) {
    out = out.filter((p) =>
      [p.name, p.place.label, ...p.interests].join(" ").toLowerCase().includes(q),
    );
  }
  return out;
}

/** Interests shared by at least one person, most common first. */
export function interestOptions(people: Person[]): string[] {
  const counts = new Map<string, number>();
  for (const p of people) for (const i of new Set(p.interests.map((x) => x.toLowerCase()))) {
    counts.set(i, (counts.get(i) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([i]) => i);
}

export type TimelineRange = "week" | "month" | "semester";
export const RANGE_DAYS: Record<TimelineRange, number> = { week: 7, month: 30, semester: 120 };

export interface TimelineEntry {
  place: string;
  people: Person[];
  /** "Robotics mixer · via Priya" for one person, "3 people met here" for a group. */
  event: string;
}

export interface TimelineDay {
  key: string;
  label: string;
  isToday: boolean;
  /** Place shown next to the date: the only place that day, or "N places". */
  placeLabel: string;
  entries: TimelineEntry[];
}

/** "Today", "Yesterday", or "Sat, Oct 4". */
export function dayLabel(iso: string, now: Date): string {
  if (dayKey(iso) === dayKey(now.toISOString())) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (dayKey(iso) === dayKey(yesterday.toISOString())) return "Yesterday";
  return formatLongDate(iso);
}

/**
 * Days with at least one meeting inside the range, newest first; within a
 * day, one entry per place with everyone met there.
 */
export function timelineDays(
  people: Person[],
  range: TimelineRange,
  now: Date,
  byName: (id: string) => string | undefined,
  placeFilter?: string,
): TimelineDay[] {
  const limit = RANGE_DAYS[range];
  const inRange = people.filter((p) => {
    const d = daysSince(p.metAt, now);
    if (d < 0 || d > limit) return false;
    return !placeFilter || placeKey(p.place.label) === placeKey(placeFilter);
  });
  // Day key → place key → people. Sorted by a real timestamp, not by
  // parsing the toDateString() key (which not every engine accepts).
  const days = new Map<string, { at: number; byPlace: Map<string, Person[]> }>();
  for (const p of inRange) {
    const dk = dayKey(p.metAt);
    const day = days.get(dk) ?? { at: new Date(p.metAt).getTime(), byPlace: new Map() };
    const pk = placeKey(p.place.label);
    day.byPlace.set(pk, [...(day.byPlace.get(pk) ?? []), p]);
    days.set(dk, day);
  }
  return [...days.entries()]
    .sort((a, b) => b[1].at - a[1].at)
    .map(([dk, { byPlace }]) => {
      const entries: TimelineEntry[] = [...byPlace.values()].map((group) => {
        const first = group[0];
        const via = first.introducedById ? byName(first.introducedById) : undefined;
        const event =
          group.length === 1
            ? [first.howMet, via ? `via ${via.split(" ")[0]}` : ""].filter(Boolean).join(" · ")
            : sharedEvent(group);
        return { place: first.place.label, people: group, event };
      });
      const sample = entries[0].people[0].metAt;
      return {
        key: dk,
        label: dayLabel(sample, now),
        isToday: dayKey(sample) === dayKey(now.toISOString()),
        placeLabel: entries.length === 1 ? entries[0].place : `${entries.length} places`,
        entries,
      };
    });
}

/** The group's shared "how we met" if everyone agrees, else a count. */
function sharedEvent(group: Person[]): string {
  const hows = new Set(group.map((p) => p.howMet.trim().toLowerCase()));
  return hows.size === 1 ? group[0].howMet : `${group.length} people met here`;
}
