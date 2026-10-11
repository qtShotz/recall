import { describe, expect, it } from "vitest";
import { seedPeople } from "@/services/seed";
import { addDays } from "./dates";
import { buildChips, filterPeople, joinNames, rowStatus, sortByMetAt } from "./peopleFilters";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const ids = (ps: { id: string }[]) => ps.map((p) => p.id);

describe("buildChips", () => {
  it("always starts with All and This week, then shared interests", () => {
    const chips = buildChips(people);
    expect(chips.slice(0, 2).map((c) => c.id)).toEqual(["all", "this-week"]);
    const labels = chips.map((c) => c.label);
    expect(labels).toContain("Tennis");
    expect(labels).toContain("Boba");
    // Every seed place is unique, so none reaches the threshold.
    expect(chips.some((c) => c.id.startsWith("place:"))).toBe(false);
  });

  it("caps the dynamic chips", () => {
    expect(buildChips(people, 1, 2)).toHaveLength(4);
  });
});

describe("filterPeople", () => {
  it("matches name, place, interest and bio case-insensitively", () => {
    expect(ids(filterPeople(people, "jake", "all", now))).toEqual(["p_jake"]);
    expect(ids(filterPeople(people, "library", "all", now))).toEqual(["p_priya"]);
    expect(ids(filterPeople(people, "TENNIS", "all", now)).sort()).toEqual(["p_jake", "p_marcus"]);
    expect(ids(filterPeople(people, "drone", "all", now))).toEqual(["p_amir"]);
  });

  it("applies chips", () => {
    expect(ids(filterPeople(people, "", "this-week", now))).toEqual(["p_amir"]);
    expect(ids(filterPeople(people, "", "interest:boba", now)).sort()).toEqual(["p_dana", "p_jake"]);
    expect(ids(filterPeople(people, "", "place:library", now))).toEqual(["p_priya"]);
  });

  it("combines chip and query", () => {
    expect(ids(filterPeople(people, "marcus", "interest:tennis", now))).toEqual(["p_marcus"]);
    expect(filterPeople(people, "zzz", "all", now)).toEqual([]);
  });
});

describe("rowStatus", () => {
  it("prefers Due, then an event within a week, then days until reach-out", () => {
    expect(rowStatus(people.find((p) => p.id === "p_jake")!, now)).toEqual({ kind: "due" });
    const sofia = rowStatus(people.find((p) => p.id === "p_sofia")!, now);
    expect(sofia.kind).toBe("event");
    expect((sofia as { label: string }).label).toMatch(/^interview (Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/);
    const marcus = rowStatus(people.find((p) => p.id === "p_marcus")!, now);
    expect(marcus).toEqual({ kind: "in", days: 6 });
  });

  it("ignores past and far-future events", () => {
    const base = people.find((p) => p.id === "p_marcus")!;
    const withEvents = {
      ...base,
      lifeEvents: [
        { id: "a", text: "Exam", date: addDays(now, -2).toISOString() },
        { id: "b", text: "Trip", date: addDays(now, 20).toISOString() },
      ],
    };
    expect(rowStatus(withEvents, now).kind).toBe("in");
  });
});

describe("helpers", () => {
  it("sorts most recently met first", () => {
    expect(ids(sortByMetAt(people))[0]).toBe("p_amir");
    expect(ids(sortByMetAt(people)).at(-1)).toBe("p_dana");
  });

  it("joins names naturally", () => {
    expect(joinNames([])).toBe("");
    expect(joinNames(["Jake"])).toBe("Jake");
    expect(joinNames(["Jake", "Priya"])).toBe("Jake and Priya");
    expect(joinNames(["Jake", "Priya", "Marcus"])).toBe("Jake, Priya and Marcus");
  });
});
