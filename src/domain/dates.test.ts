import { describe, expect, it } from "vitest";
import {
  addDays,
  cadenceFor,
  daysUntil,
  dueLabel,
  isDue,
  isDueSoon,
  nextReachOutAfterContact,
  sortByDue,
} from "./dates";
import type { Settings } from "./types";

const now = new Date("2026-10-11T12:00:00.000Z");
const settings: Settings = {
  defaultCadenceDays: 21,
  cadenceByCloseness: { close: 14, friend: 30, new: 21 },
  aiIdeasEnabled: true,
  weeklyDigest: true,
  quietHours: { start: "22:00", end: "08:00" },
  quietHoursEnabled: false,
  faceLock: false,
  recapMode: "before-events",
  dismissedIntroPairs: [],
  showMockBadges: false,
  launchFlow: true,
};

describe("due-date logic", () => {
  it("marks a past or present reach-out date as due", () => {
    expect(isDue({ nextReachOutAt: addDays(now, -1).toISOString() }, now)).toBe(true);
    expect(isDue({ nextReachOutAt: now.toISOString() }, now)).toBe(true);
    expect(isDue({ nextReachOutAt: addDays(now, 1).toISOString() }, now)).toBe(false);
  });

  it("flags due-soon only inside the window and not already due", () => {
    expect(isDueSoon({ nextReachOutAt: addDays(now, 2).toISOString() }, 3, now)).toBe(true);
    expect(isDueSoon({ nextReachOutAt: addDays(now, 5).toISOString() }, 3, now)).toBe(false);
    expect(isDueSoon({ nextReachOutAt: addDays(now, -1).toISOString() }, 3, now)).toBe(false);
  });

  it("counts whole days until a date", () => {
    expect(daysUntil(addDays(now, 4).toISOString(), now)).toBe(4);
    expect(daysUntil(addDays(now, -2).toISOString(), now)).toBe(-2);
  });

  it("uses the closeness cadence, falling back to the default", () => {
    expect(cadenceFor("close", settings)).toBe(14);
    expect(cadenceFor("friend", settings)).toBe(30);
  });

  it("schedules the next reach-out one cadence after contact", () => {
    const next = nextReachOutAfterContact({ cadenceDays: 14 }, now);
    expect(daysUntil(next, now)).toBe(14);
  });

  it("sorts the most overdue person first", () => {
    const sorted = sortByDue([
      { id: "later", nextReachOutAt: addDays(now, 3).toISOString() },
      { id: "overdue", nextReachOutAt: addDays(now, -5).toISOString() },
      { id: "today", nextReachOutAt: now.toISOString() },
    ]);
    expect(sorted.map((p) => p.id)).toEqual(["overdue", "today", "later"]);
  });

  it("produces readable due labels", () => {
    expect(dueLabel({ nextReachOutAt: now.toISOString() }, now)).toBe("Due today");
    expect(dueLabel({ nextReachOutAt: addDays(now, -1).toISOString() }, now)).toBe("1 day overdue");
    expect(dueLabel({ nextReachOutAt: addDays(now, -3).toISOString() }, now)).toBe("3 days overdue");
    expect(dueLabel({ nextReachOutAt: addDays(now, 1).toISOString() }, now)).toBe("Due in 1 day");
    expect(dueLabel({ nextReachOutAt: addDays(now, 6).toISOString() }, now)).toBe("Due in 6 days");
  });
});
