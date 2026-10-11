import { describe, expect, it } from "vitest";
import { seedPeople } from "@/services/seed";
import { addDays } from "./dates";
import { dayLabel, filterMapPeople, groupByPlace, interestOptions, timelineDays } from "./places";
import type { Person } from "./types";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const byName = (id: string) => people.find((p) => p.id === id)?.name;
const ids = (ps: Person[]) => ps.map((p) => p.id).sort();

describe("groupByPlace", () => {
  it("makes one pin per place with people and distinct-day visits", () => {
    const twoAtUnion = [
      ...people,
      { ...people[1], id: "p_x", name: "X Y", metAt: addDays(now, -3).toISOString() },
      { ...people[1], id: "p_z", name: "Z Z", metAt: addDays(now, -3).toISOString() },
    ];
    const pins = groupByPlace(twoAtUnion);
    const union = pins.find((p) => p.label === "Student Union")!;
    expect(union.people).toHaveLength(3);
    expect(union.visits).toBe(2); // Jake's day + the other two's shared day
    expect(union.people[0].id).toBe("p_x"); // newest first
  });

  it("skips people without coordinates", () => {
    const pins = groupByPlace([{ ...people[0], place: { label: "Somewhere" } }]);
    expect(pins).toEqual([]);
  });
});

describe("filterMapPeople", () => {
  it("applies the 30-day chip", () => {
    const out = filterMapPeople(people, { query: "", chip: "last-30" }, now);
    expect(ids(out)).toEqual(["p_amir", "p_jake", "p_marcus", "p_sofia"]);
  });

  it("'same day' keeps everyone from the most recent meeting day", () => {
    const out = filterMapPeople(people, { query: "", chip: "same-day" }, now);
    expect(ids(out)).toEqual(["p_amir"]);
  });

  it("filters by interest and by search", () => {
    expect(ids(filterMapPeople(people, { query: "", chip: "interest", interest: "tennis" }, now))).toEqual([
      "p_jake",
      "p_marcus",
    ]);
    expect(ids(filterMapPeople(people, { query: "library", chip: null }, now))).toEqual(["p_priya"]);
  });

  it("lists interests most common first", () => {
    expect(interestOptions(people).slice(0, 2)).toEqual(["boba", "film analysis"]);
  });
});

describe("timelineDays", () => {
  it("groups by day then place, newest first, with 'via' for introductions", () => {
    const days = timelineDays(people, "month", now, byName);
    expect(days[0].label).toMatch(/^\w{3}, \w{3} \d+$/); // Amir, 5 days ago — not today/yesterday
    expect(days.map((d) => d.entries[0].people[0].id)).toEqual(["p_amir", "p_sofia", "p_jake", "p_marcus"]);
    const jake = days.find((d) => d.entries[0].people[0].id === "p_jake")!;
    expect(jake.entries[0].event).toMatch(/via Priya$/);
    expect(jake.placeLabel).toBe("Student Union");
  });

  it("respects the range and a place filter", () => {
    expect(timelineDays(people, "week", now, byName)).toHaveLength(1); // Amir, 5 days ago
    expect(timelineDays(people, "semester", now, byName)).toHaveLength(6);
    const onlyUnion = timelineDays(people, "semester", now, byName, "student union");
    expect(onlyUnion.flatMap((d) => d.entries.flatMap((e) => ids(e.people)))).toEqual(["p_jake"]);
  });

  it("merges people met at the same place on the same day into one entry", () => {
    const group = [
      people[2],
      { ...people[2], id: "p_a", name: "A A" },
      { ...people[2], id: "p_b", name: "B B", howMet: "Something else" },
    ];
    const [day] = timelineDays(group, "semester", now, byName);
    expect(day.entries).toHaveLength(1);
    expect(day.entries[0].people).toHaveLength(3);
    expect(day.entries[0].event).toBe("3 people met here");
  });

  it("labels today and yesterday", () => {
    expect(dayLabel(now.toISOString(), now)).toBe("Today");
    expect(dayLabel(addDays(now, -1).toISOString(), now)).toBe("Yesterday");
    expect(dayLabel(addDays(now, -9).toISOString(), now)).toMatch(/^\w{3}, \w{3} \d+$/);
  });
});
