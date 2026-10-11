import type { Intro, Me, Person } from "./types";

export type Cluster = "utsa" | "tennis" | "film";

export const CLUSTERS: { key: Cluster; label: string; bg: string; fg: string }[] = [
  { key: "utsa", label: "UTSA", bg: "#C9E4F7", fg: "#0B3B5E" },
  { key: "tennis", label: "Tennis", bg: "#E2D9F5", fg: "#2F1B5E" },
  { key: "film", label: "Film", bg: "#F7D6D6", fg: "#5E1B1B" },
];

/**
 * Where someone belongs in the graph. Derived from the data: film club or
 * the tennis courts win by place, then by interest; everyone else is the
 * campus ("UTSA") cluster.
 */
export function clusterOf(person: Person): Cluster {
  const place = person.place.label.toLowerCase();
  const has = (i: string) => person.interests.some((x) => x.toLowerCase() === i);
  if (place.includes("tennis")) return "tennis";
  if (place.includes("film") || place.includes("library")) return "film";
  if (has("film analysis") || has("film club")) return "film";
  if (has("tennis") && !has("boba")) return "tennis";
  return "utsa";
}

export const YOU_ID = "me";

export interface GraphNode {
  id: string;
  label: string;
  cluster: Cluster | "you";
  person?: Person;
}

export type LinkKind = "you" | "met" | "connected" | "suggested";

export interface GraphLink {
  source: string;
  target: string;
  kind: LinkKind;
  /** For "suggested": the shared interest. */
  reason?: string;
}

/** Order-independent key for a pair of ids. */
export const pairKey = (a: string, b: string) => [a, b].sort().join("|");

const dayKey = (iso: string) => new Date(iso).toDateString();

/** Interests both people have, in A's order. */
export function sharedBetween(a: Person, b: Person): string[] {
  const bs = new Set(b.interests.map((i) => i.toLowerCase()));
  return a.interests.filter((i) => bs.has(i.toLowerCase()));
}

export function introBetween(intros: Intro[], a: string, b: string): Intro | undefined {
  const key = pairKey(a, b);
  return intros.find((i) => pairKey(i.personAId, i.personBId) === key);
}

export const isConnected = (i: Intro) => i.statusA === "yes" && i.statusB === "yes";
export const isDeclined = (i: Intro) => i.statusA === "no" || i.statusB === "no";

export interface SuggestedPair {
  a: Person;
  b: Person;
  interest: string;
}

/**
 * Pairs worth introducing: share an interest, no intro exists yet, no
 * real-world link (introducer / same place and day), and not dismissed.
 * Most shared interests first.
 */
export function suggestedPairs(
  people: Person[],
  intros: Intro[],
  dismissed: string[],
): SuggestedPair[] {
  const out: SuggestedPair[] = [];
  const dismissedSet = new Set(dismissed);
  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      const a = people[i];
      const b = people[j];
      const key = pairKey(a.id, b.id);
      if (dismissedSet.has(key) || introBetween(intros, a.id, b.id)) continue;
      if (metTogether(a, b)) continue;
      const shared = sharedBetween(a, b);
      if (shared.length === 0) continue;
      out.push({ a, b, interest: shared[0] });
    }
  }
  return out;
}

/** They already know each other through you or an event. */
export function metTogether(a: Person, b: Person): boolean {
  if (a.introducedById === b.id || b.introducedById === a.id) return true;
  if (a.introducedById && a.introducedById === b.introducedById) return true;
  return (
    a.place.label.toLowerCase() === b.place.label.toLowerCase() &&
    dayKey(a.metAt) === dayKey(b.metAt)
  );
}

export interface Graph {
  nodes: GraphNode[];
  links: GraphLink[];
}

/**
 * You in the middle linked to everyone; people linked when they share an
 * introducer or were met at the same place and time; a "connected" link for
 * accepted intros; dashed "suggested" links for the top candidates.
 */
export function buildGraph(
  people: Person[],
  intros: Intro[],
  suggestions: SuggestedPair[],
  maxSuggested = 1,
): Graph {
  const nodes: GraphNode[] = [
    { id: YOU_ID, label: "You", cluster: "you" },
    ...people.map((p) => ({ id: p.id, label: initials(p.name), cluster: clusterOf(p), person: p })),
  ];
  const links: GraphLink[] = people.map((p) => ({ source: YOU_ID, target: p.id, kind: "you" as const }));
  const seen = new Set<string>();
  const add = (a: string, b: string, kind: LinkKind, reason?: string) => {
    const key = `${kind}:${pairKey(a, b)}`;
    if (seen.has(key) || a === b) return;
    seen.add(key);
    links.push({ source: a, target: b, kind, reason });
  };
  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      if (metTogether(people[i], people[j])) add(people[i].id, people[j].id, "met");
    }
  }
  for (const intro of intros) {
    if (isConnected(intro) && people.some((p) => p.id === intro.personAId) && people.some((p) => p.id === intro.personBId)) {
      add(intro.personAId, intro.personBId, "connected");
    }
  }
  for (const s of suggestions.slice(0, maxSuggested)) add(s.a.id, s.b.id, "suggested", s.interest);
  return { nodes, links };
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** "Abe thinks you two would get along. You both love film analysis. Want an intro?" */
export function introMessage(me: Me, interest: string): string {
  return `${me.name} thinks you two would get along. You both love ${interest}. Want an intro?`;
}

/** The counter on the intro screen. */
export function connectionStats(intros: Intro[]) {
  const accepted = intros.filter(isConnected).length;
  const waiting = intros.filter((i) => !isConnected(i) && !isDeclined(i)).length;
  return { people: accepted * 2, accepted, waiting };
}
