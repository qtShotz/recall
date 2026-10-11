import { isDue } from "./dates";
import { clusterOf, metTogether } from "./graph";
import { upcomingLifeEvent } from "./nudges";
import { firstName, joinNames } from "./peopleFilters";
import type { Person } from "./types";
import type { GuestSuggestion } from "@/services/ai";

export interface Guest {
  person: Person;
  /** "Loves boba · due to reach out" */
  reason: string;
  /** Preselected by default? False for "maybe skip" people and non-matches. */
  suggested: boolean;
}

export const GROUP_SIZES = [4, 5, 6];
export const DEFAULT_PROMPT = "Boba after class, Thursday";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Turns the AI's ranked suggestions into the full guest list: matches first
 * (preselected), then everyone else, each with a short reason built from the
 * suggestion, due state, upcoming events and whether they know the others.
 */
export function buildGuestList(
  suggestions: GuestSuggestion[],
  people: Person[],
  now: Date,
): Guest[] {
  const byScore = new Map(suggestions.map((s) => [s.person.id, s]));
  const matches = suggestions.map((s) => s.person);
  const rest = people.filter((p) => !byScore.has(p.id));
  const all = [...matches, ...rest];

  return all.map((person) => {
    const s = byScore.get(person.id);
    const event = upcomingLifeEvent(person, now, 7); // anything this week → maybe skip
    const bits: string[] = [];

    if (event) {
      bits.push(cap(event.text.toLowerCase().includes("interview") ? "interview soon" : event.text), "maybe skip");
      return { person, reason: bits.join(" · "), suggested: false };
    }

    // Prefer an interest match; "Notes mention thursday" is not a reason to invite someone.
    const interestReason = s?.reasons.find((r) => r.startsWith("Into "))?.replace(/^Into /, "Loves ");
    const first =
      interestReason ??
      (person.interests[0] ? cap(person.interests[0]) : `Met at ${person.place.label.toLowerCase()}`);
    bits.push(first);
    if (isDue(person, now)) bits.push("due to reach out");
    else if (person.closeness === "close") bits.push("close friend");
    else {
      const others = all.filter((o) => o.id !== person.id);
      const knowsSomeone = others.some((o) => metTogether(person, o));
      if (!knowsSomeone && others.length > 0) bits.push("hasn't met the others");
    }
    return { person, reason: bits.join(" · "), suggested: !!s };
  });
}

/** How many distinct clusters the selected guests come from. */
export function circlesMixed(selected: Person[]): number {
  return new Set(selected.map(clusterOf)).size;
}

/** The text you'd paste into a group chat. MOCK: invites are not sent. */
export function inviteMessage(prompt: string, hostName: string, guests: Person[]): string {
  const names = joinNames(guests.map((g) => firstName(g.name)));
  return `${hostName} here — ${prompt.trim().replace(/[.!]$/, "")}? Inviting ${names}. Reply if you're in!`;
}
