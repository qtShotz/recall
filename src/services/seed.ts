import { addDays, daysAgo } from "@/domain/dates";
import type { Gathering, Intro, Me, Person, Settings } from "@/domain/types";

/**
 * Demo data. Dates are generated relative to `now` so the map, timeline,
 * due-dates and nudges always have fresh content when the demo runs.
 */

export const ME: Me = {
  name: "Abe",
  handle: "abe",
  interests: ["startups", "podcasts", "tennis", "boba", "film analysis"],
};

/** Known demo places near one campus. Used by the mock LocationService too. */
export const DEMO_PLACES = {
  studentUnion: { label: "Student Union", lat: 30.2866, lng: -97.7411 },
  library: { label: "Library", lat: 30.2828, lng: -97.7381 },
  tennisCourts: { label: "Tennis Courts", lat: 30.291, lng: -97.729 },
  investmentSociety: { label: "Investment Society", lat: 30.2841, lng: -97.7378 },
  orientation: { label: "Orientation (Gregory Gym)", lat: 30.284, lng: -97.7325 },
  dorms: { label: "Jester Dorms", lat: 30.2823, lng: -97.7362 },
} as const;

export const DEFAULT_SETTINGS: Settings = {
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

export function seedPeople(now: Date = new Date()): Person[] {
  const iso = (d: Date) => d.toISOString();
  return [
    {
      id: "p_priya",
      name: "Priya Shah",
      metAt: daysAgo(38, now),
      place: DEMO_PLACES.library,
      howMet: "Sat next to each other at the film club screening in the library",
      interests: ["film analysis", "film club", "screenwriting"],
      notes:
        "Runs the Thursday film club. Loves A24 and Wong Kar-wai. Mentioned she wants to make a short this spring.",
      source: "me",
      closeness: "friend",
      cadenceDays: 30,
      nextReachOutAt: daysAgo(3, now), // due
      createdAt: daysAgo(38, now),
    },
    {
      id: "p_jake",
      name: "Jake Moreno",
      metAt: daysAgo(14, now),
      place: DEMO_PLACES.studentUnion,
      howMet: "Priya introduced us at the Student Union over boba",
      introducedById: "p_priya",
      interests: ["boba", "podcasts", "robotics", "tennis"],
      notes:
        "Wants to start a campus startups podcast. His sister is a freshman at Rouse. Plays tennis on weekends.",
      source: "me",
      closeness: "new",
      cadenceDays: 14,
      nextReachOutAt: daysAgo(1, now), // due
      lifeEvents: [
        {
          id: "le_jake_1",
          text: "Sister started as a freshman at Rouse",
          date: daysAgo(10, now),
        },
      ],
      openLoops: [
        { id: "ol_jake_1", text: "You said you'd send him the robotics club link.", createdAt: daysAgo(13, now) },
      ],
      createdAt: daysAgo(14, now),
    },
    {
      id: "p_marcus",
      name: "Marcus Lee",
      metAt: daysAgo(27, now),
      place: DEMO_PLACES.tennisCourts,
      howMet: "Pick-up doubles at the tennis courts",
      interests: ["tennis", "film analysis"],
      notes: "Strong serve. Also in the film club, has opinions about Dune.",
      source: "me",
      closeness: "friend",
      cadenceDays: 30,
      nextReachOutAt: iso(addDays(now, 6)),
      createdAt: daysAgo(27, now),
    },
    {
      id: "p_sofia",
      name: "Sofia Reyes",
      metAt: daysAgo(9, now),
      place: DEMO_PLACES.investmentSociety,
      howMet: "Investment Society pitch night",
      interests: ["investing", "fintech", "coffee"],
      notes: "Prepping for a fintech internship interview. Asked for a mock-interview partner.",
      source: "me",
      closeness: "new",
      cadenceDays: 21,
      nextReachOutAt: iso(addDays(now, 2)),
      lifeEvents: [
        {
          id: "le_sofia_1",
          text: "Internship interview on Thursday",
          date: iso(nextWeekday(now, 4)),
        },
      ],
      createdAt: daysAgo(9, now),
    },
    {
      id: "p_dana",
      name: "Dana Kim",
      metAt: daysAgo(42, now),
      place: DEMO_PLACES.orientation,
      howMet: "Orientation group, same icebreaker table",
      interests: ["band", "boba", "drums"],
      notes: "Plays drums in the marching band. Knows every boba place within a mile.",
      source: "me",
      closeness: "close",
      cadenceDays: 14,
      nextReachOutAt: iso(addDays(now, 9)),
      createdAt: daysAgo(42, now),
    },
    {
      id: "p_amir",
      name: "Amir Tehrani",
      metAt: daysAgo(5, now),
      place: DEMO_PLACES.dorms,
      howMet: "Added himself via my link after the dorm mixer",
      interests: ["robotics", "startups", "hiking"],
      notes: "",
      bio: "CS sophomore building a drone delivery side project. Always down to hike or talk startups.",
      links: [
        { kind: "linkedin", value: "linkedin.com/in/amir-tehrani" },
        { kind: "snapchat", value: "amir.t" },
        { kind: "phone", value: "(555) 014-2290" },
      ],
      source: "self-added",
      closeness: "new",
      cadenceDays: 21,
      nextReachOutAt: iso(addDays(now, 16)),
      createdAt: daysAgo(5, now),
    },
  ];
}

export function seedIntros(now: Date = new Date()): Intro[] {
  return [
    {
      id: "i_jake_amir",
      personAId: "p_jake",
      personBId: "p_amir",
      reason: "Both into robotics; Jake wants podcast guests, Amir is building drones.",
      message: "Abe thinks you two would get along. You both love robotics. Want an intro?",
      statusA: "yes",
      statusB: "pending",
      createdAt: daysAgo(2, now),
    },
    {
      id: "i_dana_jake",
      personAId: "p_dana",
      personBId: "p_jake",
      reason: "Both love boba.",
      message: "Abe thinks you two would get along. You both love boba. Want an intro?",
      statusA: "yes",
      statusB: "yes",
      createdAt: daysAgo(12, now),
    },
  ];
}

export function seedGatherings(now: Date = new Date()): Gathering[] {
  return [
    {
      id: "g_film_night",
      title: "Film night",
      invitedPersonIds: ["p_priya", "p_marcus"],
      createdAt: daysAgo(6, now),
    },
  ];
}

/** Next occurrence of a weekday (0 = Sunday … 6 = Saturday), at least 1 day out. */
function nextWeekday(now: Date, weekday: number): Date {
  const d = new Date(now);
  const delta = ((weekday - d.getDay() + 7) % 7) || 7;
  d.setDate(d.getDate() + delta);
  d.setHours(10, 0, 0, 0);
  return d;
}
