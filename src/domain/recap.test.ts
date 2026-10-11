import { describe, expect, it } from "vitest";
import { ME, seedPeople } from "@/services/seed";
import { DEMO_EVENT, easyOpeners, recapBullets, recapCandidates, recapSubtitle } from "./recap";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const byId = (id: string) => people.find((p) => p.id === id)!;

describe("recapCandidates", () => {
  it("puts Jake first for the robotics club at the Student Union", () => {
    const c = recapCandidates(people, DEMO_EVENT);
    expect(c[0].person.id).toBe("p_jake"); // place + interest
    expect(c[0].why).toBe("likely");
    expect(c.map((x) => x.person.id)).toContain("p_amir"); // robotics
    expect(c.map((x) => x.person.id)).not.toContain("p_priya");
  });

  it("also surfaces people whose usual place is nearby", () => {
    const c = recapCandidates(people, DEMO_EVENT, ["Library"]);
    const priya = c.find((x) => x.person.id === "p_priya")!;
    expect(priya.why).toBe("nearby");
    expect(recapSubtitle(priya)).toMatch(/^Nearby\. Last saw them/);
  });
});

describe("recapBullets", () => {
  it("builds the design's three bullets for Jake", () => {
    const bullets = recapBullets(byId("p_jake"), "Priya Shah", DEMO_EVENT);
    expect(bullets[0]).toBe("Wants to start a campus startups podcast");
    expect(bullets[1]).toMatch(/^Into boba, podcasts and tennis; sister started/);
    expect(bullets[2]).toBe("Introduced by Priya Shah");
  });

  it("falls back to how you met", () => {
    const p = { ...byId("p_amir"), notes: "", interests: [], lifeEvents: [] };
    expect(recapBullets(p, undefined)).toEqual([p.howMet]);
  });
});

describe("easyOpeners", () => {
  it("offers the podcast and tennis openers for Jake", () => {
    expect(easyOpeners(byId("p_jake"), ME.interests, now)).toEqual([
      "How's the podcast going?",
      "Boba after this?",
    ]);
  });

  it("adds an event opener only for upcoming events", () => {
    expect(easyOpeners(byId("p_sofia"), ME.interests, now)).toContain("Ready for the interview?");
  });

  it("always offers something", () => {
    const p = { ...byId("p_amir"), notes: "", interests: ["knitting"], lifeEvents: [] };
    expect(easyOpeners(p, ME.interests, now)).toEqual(["Hey Amir, how've you been?"]);
  });
});
