import { describe, expect, it } from "vitest";
import { MockAiService } from "@/services/ai";
import { seedPeople } from "@/services/seed";
import { buildGuestList, circlesMixed, inviteMessage } from "./gather";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const ai = new MockAiService(() => now);

describe("buildGuestList", () => {
  it("lists boba people first with reasons, then the rest", async () => {
    const guests = buildGuestList(await ai.suggestGuests("Boba after class, Thursday", people), people, now);
    expect(guests).toHaveLength(people.length);
    const jake = guests.find((g) => g.person.id === "p_jake")!;
    expect(jake.suggested).toBe(true);
    expect(jake.reason).toBe("Loves boba · due to reach out");
    const dana = guests.find((g) => g.person.id === "p_dana")!;
    expect(dana.reason).toBe("Loves boba · close friend");
    expect(guests.findIndex((g) => g.person.id === "p_jake")).toBeLessThan(
      guests.findIndex((g) => g.person.id === "p_marcus"),
    );
  });

  it("marks someone with an interview this week as maybe skip, unselected", async () => {
    const guests = buildGuestList([], people, now);
    const sofia = guests.find((g) => g.person.id === "p_sofia")!;
    expect(sofia.suggested).toBe(false);
    expect(sofia.reason).toMatch(/maybe skip$/);
  });

  it("notes when someone hasn't met the others", async () => {
    const guests = buildGuestList([], people, now);
    const marcus = guests.find((g) => g.person.id === "p_marcus")!;
    expect(marcus.reason).toMatch(/hasn't met the others$/);
  });
});

describe("circlesMixed / inviteMessage", () => {
  it("counts distinct clusters and writes the invite", () => {
    const pick = (ids: string[]) => people.filter((p) => ids.includes(p.id));
    expect(circlesMixed(pick(["p_jake", "p_dana"]))).toBe(1); // both UTSA
    expect(circlesMixed(pick(["p_jake", "p_marcus", "p_priya"]))).toBe(3);
    expect(inviteMessage("Boba after class, Thursday", "Abe", pick(["p_jake", "p_dana"]))).toBe(
      "Abe here — Boba after class, Thursday? Inviting Jake and Dana. Reply if you're in!",
    );
  });
});
