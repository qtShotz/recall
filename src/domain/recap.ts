import { formatShortDate } from "./dates";
import { extractIntent, upcomingLifeEvent } from "./nudges";
import { firstName, joinNames } from "./peopleFilters";
import type { Person } from "./types";

/** MOCK: a stand-in for a calendar event until a calendar integration exists. */
export interface UpcomingEvent {
  title: string;
  place: string;
  minutesAway: number;
  /** Words that hint at who'd be there, e.g. ["robotics"]. */
  keywords: string[];
}

export const DEMO_EVENT: UpcomingEvent = {
  title: "Robotics club",
  place: "Student Union",
  minutesAway: 10,
  keywords: ["robotics"],
};

export interface RecapCandidate {
  person: Person;
  score: number;
  /** "Likely there" (matches the event) or "Nearby" (near their usual place). */
  why: "likely" | "nearby";
}

const lower = (s: string) => s.toLowerCase();

/**
 * Who you're likely to run into: people whose usual place matches the
 * event's place or whose interests match its keywords, plus anyone whose
 * usual place is one of the `nearbyPlaces` the location service reports.
 * Highest score first; ties broken by most recently met.
 */
export function recapCandidates(
  people: Person[],
  event: UpcomingEvent,
  nearbyPlaces: string[] = [],
): RecapCandidate[] {
  const nearby = new Set(nearbyPlaces.map(lower));
  return people
    .map((person) => {
      let score = 0;
      if (lower(person.place.label) === lower(event.place)) score += 3;
      for (const k of event.keywords) {
        if (person.interests.some((i) => lower(i).includes(lower(k)))) score += 3;
        if (lower(person.notes).includes(lower(k))) score += 1;
      }
      const isNearby = nearby.has(lower(person.place.label));
      if (isNearby) score += 2;
      return { person, score, why: score >= 3 ? ("likely" as const) : ("nearby" as const), isNearby };
    })
    .filter((c) => c.score >= 3 || c.isNearby)
    .sort(
      (a, b) =>
        b.score - a.score || new Date(b.person.metAt).getTime() - new Date(a.person.metAt).getTime(),
    )
    .map(({ person, score, why }) => ({ person, score, why }));
}

/** "Likely there. Last saw them Oct 4." */
export function recapSubtitle(c: RecapCandidate): string {
  const lead = c.why === "likely" ? "Likely there." : "Nearby.";
  return `${lead} Last saw them ${formatShortDate(c.person.metAt)}.`;
}

/**
 * Three-ish bullets: what they want to do, interests plus any life event,
 * and who introduced you.
 */
export function recapBullets(
  person: Person,
  introducerName: string | undefined,
  event?: UpcomingEvent,
): string[] {
  const out: string[] = [];
  const intent = extractIntent(person.notes);
  if (intent) out.push(`Wants to ${intent.verbPhrase}`);

  // Interests other than the ones the event already implies.
  const skip = new Set((event?.keywords ?? []).map(lower));
  const interests = person.interests.filter((i) => !skip.has(lower(i))).slice(0, 3);
  const life = person.lifeEvents?.[0]?.text;
  const parts = [interests.length ? `Into ${joinNames(interests)}` : "", life ? lowerFirst(life) : ""].filter(Boolean);
  if (parts.length) out.push(parts.join("; "));

  if (introducerName) out.push(`Introduced by ${introducerName}`);
  if (out.length === 0 && person.howMet) out.push(person.howMet);
  return out;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Short chips to start a conversation with. */
export function easyOpeners(person: Person, myInterests: string[], now: Date): string[] {
  const out: string[] = [];
  const intent = extractIntent(person.notes);
  if (intent) {
    const noun = intent.thing.split(/\s+/).at(-1) ?? "project";
    out.push(`How's the ${noun} going?`);
  }
  const mine = new Set(myInterests.map(lower));
  const shared = person.interests.find((i) => mine.has(lower(i)));
  if (shared === "tennis") out.push("Tennis this weekend?");
  else if (shared === "boba") out.push("Boba after this?");
  else if (shared) out.push(`Still into ${shared}?`);
  const up = upcomingLifeEvent(person, now, 10);
  if (up && out.length < 3) out.push(`Ready for the ${up.text.toLowerCase().includes("interview") ? "interview" : "big day"}?`);
  if (out.length === 0) out.push(`Hey ${firstName(person.name)}, how've you been?`);
  return out.slice(0, 3);
}

export const RECAP_MODES: { key: "before-events" | "when-nearby" | "never"; label: string }[] = [
  { key: "before-events", label: "Before my events" },
  { key: "when-nearby", label: "When nearby" },
  { key: "never", label: "Never" },
];
