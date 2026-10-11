import { describe, expect, it } from "vitest";
import { addDays } from "@/domain/dates";
import { MockAiService } from "./ai";
import { ME, seedPeople } from "./seed";

const now = new Date("2026-10-11T12:00:00.000Z");
const ai = new MockAiService(() => now);
const people = seedPeople(now);
const byId = (id: string) => people.find((p) => p.id === id)!;

describe("MockAiService.parseNote", () => {
  it("extracts name, introducer, place, interests and intent from a capture", async () => {
    const draft = await ai.parseNote(
      "Met Jake Moreno at the Student Union, introduced by Priya Shah. Loves boba and podcasts, does robotics, wants to start a campus startups podcast.",
    );
    expect(draft.name).toBe("Jake Moreno");
    expect(draft.introducerName).toBe("Priya Shah");
    expect(draft.howMet).toContain("Student Union");
    expect(draft.interests).toEqual(expect.arrayContaining(["boba", "podcasts", "robotics", "startups"]));
    expect(draft.intent).toBe("start a campus startups podcast");
  });

  it("parses the capture design's example sentence", async () => {
    const draft = await ai.parseNote(
      "Jake Moreno, met at the robotics mixer. Priya introduced us. Into boba, podcasts and tennis. Wants to start a campus startups podcast.",
    );
    expect(draft.name).toBe("Jake Moreno");
    expect(draft.howMet).toBe("Robotics mixer");
    expect(draft.introducerName).toBe("Priya");
    expect(draft.interests).toEqual(expect.arrayContaining(["boba", "podcasts", "tennis", "robotics"]));
  });

  it("does not mistake the introducer for the person", async () => {
    const draft = await ai.parseNote("Through Priya I met Marcus at the Tennis Courts, plays tennis.");
    expect(draft.introducerName).toBe("Priya");
    expect(draft.name).toBe("Marcus");
    expect(draft.interests).toContain("tennis");
  });

  it("does not mistake 'great at tennis' for a place", async () => {
    const draft = await ai.parseNote("Met Marcus Lee, he's great at tennis.");
    expect(draft.name).toBe("Marcus Lee");
    expect(draft.howMet).toBeUndefined();
    expect(draft.interests).toContain("tennis");
  });

  it("returns an empty draft for text with no signals", async () => {
    const draft = await ai.parseNote("nice weather today");
    expect(draft.name).toBeUndefined();
    expect(draft.interests).toEqual([]);
  });
});

describe("MockAiService.suggestNudges", () => {
  it("gives Jake three openers: the podcast, boba and tennis", async () => {
    const nudges = await ai.suggestNudges(byId("p_jake"), ME);
    expect(nudges).toHaveLength(3);
    expect(nudges[0].label).toBe("Ask about the podcast");
    expect(nudges[0].text).toMatch(/campus startups podcast/);
    expect(nudges.map((n) => n.label)).toEqual(
      expect.arrayContaining(["Boba invite", "Shared interest: tennis"]),
    );
    expect(nudges.every((n) => n.personId === "p_jake")).toBe(true);
  });

  it("leads with a follow-up when a life event just happened", async () => {
    const person = {
      ...byId("p_marcus"),
      notes: "",
      lifeEvents: [{ id: "e", text: "Tennis final", date: addDays(now, -2).toISOString() }],
    };
    const nudges = await ai.suggestNudges(person, ME);
    expect(nudges[0].kind).toBe("life-event");
    expect(nudges[0].text).toMatch(/tennis final/i);
  });

  it("falls back to a generic check-in when nothing matches", async () => {
    const nudges = await ai.suggestNudges(
      { ...byId("p_dana"), notes: "", interests: [], lifeEvents: [] },
      ME,
    );
    expect(nudges).toHaveLength(1);
    expect(nudges[0].kind).toBe("generic");
    expect(nudges[0].text).toMatch(/Dana/);
  });
});

describe("MockAiService.suggestGiveFirst", () => {
  it("offers good luck, practice and a follow-up for Sofia's interview", async () => {
    const sofia = byId("p_sofia");
    const event = sofia.lifeEvents![0];
    const options = await ai.suggestGiveFirst(sofia, event);
    expect(options.map((o) => o.label)).toEqual(["Good luck", "Offer practice", "Follow up after"]);
    expect(options[0].text).toMatch(/Sofia/);
    expect(options[1].text).toMatch(/investing|fintech/);
  });
});

describe("MockAiService.suggestIntro", () => {
  it("pairs people who share an interest and skips existing introducer links", async () => {
    const candidates = await ai.suggestIntro(people);
    const pair = (a: string, b: string) =>
      candidates.find(
        (c) => (c.personAId === a && c.personBId === b) || (c.personAId === b && c.personBId === a),
      );
    expect(pair("p_priya", "p_marcus")?.reason).toContain("film analysis");
    expect(pair("p_jake", "p_amir")?.reason).toContain("robotics");
    // Priya introduced Jake, so they already know each other.
    expect(pair("p_priya", "p_jake")).toBeUndefined();
  });
});

describe("MockAiService.suggestGuests", () => {
  it("ranks film people first for a film night", async () => {
    const guests = await ai.suggestGuests("Film night this Friday", people);
    expect(guests.slice(0, 2).map((g) => g.person.id).sort()).toEqual(["p_marcus", "p_priya"]);
    expect(guests[0].reasons[0]).toMatch(/film/i);
  });

  it("excludes people with no match", async () => {
    const guests = await ai.suggestGuests("Drone building session", people);
    expect(guests.map((g) => g.person.id)).toContain("p_amir");
    expect(guests.map((g) => g.person.id)).not.toContain("p_priya");
  });

  it("does not suggest a close friend for an unrelated plan", async () => {
    const guests = await ai.suggestGuests("Film night Friday", people);
    expect(guests.map((g) => g.person.id)).not.toContain("p_dana"); // close, but band/boba
    expect(guests.map((g) => g.person.id).sort()).toEqual(["p_marcus", "p_priya"]);
  });
});
