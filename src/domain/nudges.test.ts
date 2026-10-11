import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, seedPeople } from "@/services/seed";
import { addDays, daysUntil } from "./dates";
import {
  applyCadenceRules,
  eventPhrase,
  followUpDate,
  heroBlurb,
  nextUp,
  notificationItems,
  previewNudge,
  upcomingLifeEvent,
} from "./nudges";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const byId = (id: string) => people.find((p) => p.id === id)!;

describe("life events", () => {
  it("finds Sofia's upcoming interview and phrases it", () => {
    const ev = upcomingLifeEvent(byId("p_sofia"), now)!;
    expect(ev.text).toMatch(/interview/i);
    expect(eventPhrase(ev)).toMatch(/^interview (Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/);
  });

  it("schedules the follow-up the morning after", () => {
    const ev = upcomingLifeEvent(byId("p_sofia"), now)!;
    const follow = new Date(followUpDate(ev));
    expect(daysUntil(follow.toISOString(), new Date(ev.date))).toBe(1);
    expect(follow.getHours()).toBe(10);
  });

  it("ignores events too far out", () => {
    const p = { lifeEvents: [{ id: "x", text: "Trip", date: addDays(now, 30).toISOString() }] };
    expect(upcomingLifeEvent(p, now)).toBeUndefined();
  });
});

describe("heroBlurb", () => {
  it("mentions interests and the intent from notes", () => {
    expect(heroBlurb(byId("p_jake"))).toBe(
      "Jake is into boba, podcasts, robotics and tennis and wants to start a campus startups podcast. Here are three ways to open.",
    );
  });
});

describe("applyCadenceRules", () => {
  it("re-derives cadence by closeness and keeps the last-contact anchor", () => {
    const settings = { ...DEFAULT_SETTINGS, cadenceByCloseness: { close: 7, friend: 14, new: 30 } };
    const updates = applyCadenceRules(people, settings);
    const jake = updates.find((u) => u.id === "p_jake")!; // new: 14 → 30
    expect(jake.patch.cadenceDays).toBe(30);
    // Jake was due 1 day ago on a 14-day cadence → last contact 15 days ago → now due in 15 days.
    expect(daysUntil(jake.patch.nextReachOutAt!, now)).toBe(15);
    const dana = updates.find((u) => u.id === "p_dana")!; // close: 14 → 7
    expect(dana.patch.cadenceDays).toBe(7);
  });

  it("returns nothing when the rules already match", () => {
    // Jake is seeded on a 14-day cadence despite being "new" (21), so skip him.
    const consistent = people.filter((p) => p.id !== "p_jake");
    expect(applyCadenceRules(consistent, DEFAULT_SETTINGS)).toEqual([]);
  });
});

describe("previewNudge", () => {
  it("uses interests when ideas are on, and a plain line when off", () => {
    const jake = { ...byId("p_jake"), interests: ["boba"] };
    expect(previewNudge(jake, DEFAULT_SETTINGS, now)).toBe(
      "Recall: It's been 3 weeks since you met Jake. Jake is into boba. Want to grab some this week?",
    );
    expect(previewNudge(jake, { ...DEFAULT_SETTINGS, aiIdeasEnabled: false }, now)).toBe(
      "Recall: It's been 3 weeks since you met Jake. Want to say hi this week?",
    );
  });
});

describe("notificationItems", () => {
  it("lists due people first, then events, then reminders", () => {
    const items = notificationItems(
      people,
      [{ id: "r1", title: "Finish your mixer notes", at: now.toISOString(), href: "/mixer/review" }],
      now,
    );
    expect(items[0].kind).toBe("due");
    expect(items.filter((i) => i.kind === "due").map((i) => i.personId).sort()).toEqual([
      "p_jake",
      "p_priya",
    ]);
    expect(items.some((i) => i.kind === "event" && i.personId === "p_sofia")).toBe(true);
    expect(items.at(-1)?.kind).toBe("reminder");
  });

  it("finds the next person up, skipping the current one", () => {
    const items = notificationItems(people, [], now);
    expect(nextUp(items, "p_priya")?.personId).toBe("p_jake");
  });
});
