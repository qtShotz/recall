import { describe, expect, it } from "vitest";
import { ME, seedIntros, seedPeople } from "@/services/seed";
import {
  buildGraph,
  clusterOf,
  connectionStats,
  introMessage,
  metTogether,
  pairKey,
  suggestedPairs,
} from "./graph";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const intros = seedIntros(now);
const byId = (id: string) => people.find((p) => p.id === id)!;

describe("clusterOf", () => {
  it("derives clusters from place and interests", () => {
    expect(clusterOf(byId("p_marcus"))).toBe("tennis"); // tennis courts
    expect(clusterOf(byId("p_priya"))).toBe("film"); // library + film
    expect(clusterOf(byId("p_jake"))).toBe("utsa"); // student union, boba + tennis
    expect(clusterOf(byId("p_sofia"))).toBe("utsa");
  });
});

describe("suggestedPairs", () => {
  it("suggests Priya + Marcus (film) and skips existing intros, links and dismissals", () => {
    const pairs = suggestedPairs(people, intros, []);
    const keys = pairs.map((p) => pairKey(p.a.id, p.b.id));
    expect(keys).toContain(pairKey("p_priya", "p_marcus"));
    expect(pairs.find((p) => pairKey(p.a.id, p.b.id) === pairKey("p_priya", "p_marcus"))?.interest).toBe(
      "film analysis",
    );
    // Dana–Jake is an accepted intro; Jake–Amir is pending; Priya introduced Jake.
    expect(keys).not.toContain(pairKey("p_dana", "p_jake"));
    expect(keys).not.toContain(pairKey("p_jake", "p_amir"));
    expect(keys).not.toContain(pairKey("p_priya", "p_jake"));

    const dismissed = suggestedPairs(people, intros, [pairKey("p_priya", "p_marcus")]);
    expect(dismissed.map((p) => pairKey(p.a.id, p.b.id))).not.toContain(pairKey("p_priya", "p_marcus"));
  });

  it("treats same place + same day as already met", () => {
    const a = byId("p_marcus");
    const b = { ...byId("p_sofia"), place: a.place, metAt: a.metAt };
    expect(metTogether(a, b)).toBe(true);
    expect(metTogether(a, byId("p_sofia"))).toBe(false);
  });
});

describe("buildGraph", () => {
  it("links you to everyone, adds met/connected/suggested edges", () => {
    const g = buildGraph(people, intros, suggestedPairs(people, intros, []));
    expect(g.nodes[0].id).toBe("me");
    expect(g.nodes).toHaveLength(people.length + 1);
    expect(g.links.filter((l) => l.kind === "you")).toHaveLength(people.length);
    const kinds = (a: string, b: string) =>
      g.links.filter((l) => pairKey(l.source, l.target) === pairKey(a, b)).map((l) => l.kind);
    expect(kinds("p_priya", "p_jake")).toEqual(["met"]); // introducer
    expect(kinds("p_dana", "p_jake")).toEqual(["connected"]); // accepted intro
    expect(kinds("p_priya", "p_marcus")).toEqual(["suggested"]);
    expect(g.links.filter((l) => l.kind === "suggested")).toHaveLength(1);
  });
});

describe("intro helpers", () => {
  it("builds the message and counts connections", () => {
    expect(introMessage(ME, "film analysis")).toBe(
      "Abe thinks you two would get along. You both love film analysis. Want an intro?",
    );
    expect(connectionStats(intros)).toEqual({ people: 2, accepted: 1, waiting: 1 });
  });
});
