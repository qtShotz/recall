import { addDays, cadenceFor, daysUntil, formatWeekday, isDue } from "./dates";
import { firstName, joinNames } from "./peopleFilters";
import type { AppReminder, ISODate, LifeEvent, Patch, Person, Settings } from "./types";

/** The soonest life event within `withinDays` days (today counts). */
export function upcomingLifeEvent(
  person: Pick<Person, "lifeEvents">,
  now: Date,
  withinDays = 10,
): LifeEvent | undefined {
  return (person.lifeEvents ?? [])
    .map((e) => ({ e, d: daysUntil(e.date, now) }))
    .filter(({ d }) => d >= 0 && d <= withinDays)
    .sort((a, b) => a.d - b.d)[0]?.e;
}

/** A life event that happened in the last `withinDays` days (worth a follow-up). */
export function recentLifeEvent(
  person: Pick<Person, "lifeEvents">,
  now: Date,
  withinDays = 7,
): LifeEvent | undefined {
  return (person.lifeEvents ?? [])
    .map((e) => ({ e, d: daysUntil(e.date, now) }))
    .filter(({ d }) => d < 0 && d >= -withinDays)
    .sort((a, b) => b.d - a.d)[0]?.e;
}

/** "interview Thursday" from "Internship interview on Thursday". */
export function eventPhrase(event: LifeEvent): string {
  const keyword =
    event.text.match(/\b(interview|birthday|exam|game|show|trip|move|recital|audition|final)\b/i)?.[1] ??
    event.text.split(/\s+/).slice(0, 2).join(" ");
  return `${keyword.toLowerCase()} ${formatWeekday(event.date)}`;
}

/** The morning after the event, at 10:00 local — when to ask how it went. */
export function followUpDate(event: LifeEvent): ISODate {
  const d = addDays(event.date, 1);
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
}

export const followUpTitle = (person: Pick<Person, "name">, event: LifeEvent) =>
  `Ask ${firstName(person.name)} how the ${eventPhrase(event).split(" ")[0]} went`;

/** Is there already a scheduled follow-up reminder for this person and event? */
export function existingFollowUp(
  reminders: AppReminder[],
  person: Pick<Person, "name">,
  event: LifeEvent,
): AppReminder | undefined {
  const title = followUpTitle(person, event);
  return reminders.find((r) => r.title === title);
}

/**
 * Something the person said they want to do, from private notes.
 * "Wants to start a campus startups podcast." → { verbPhrase: "start a campus
 * startups podcast", thing: "campus startups podcast" }.
 */
export function extractIntent(notes: string): { verbPhrase: string; thing: string } | undefined {
  const m = notes.match(
    /\bwants? to ((?:start|build|launch|make|run|open|join|learn)?\s*(?:a|an|the)?\s*([^.;,\n]+))/i,
  );
  if (!m) return undefined;
  return { verbPhrase: m[1].trim(), thing: m[2].trim() };
}

/** Hero copy for the nudge screen. Pronouns unknown, so names and "they". */
export function heroBlurb(person: Person): string {
  const first = firstName(person.name);
  const likes = person.interests.length ? `${first} is into ${joinNames(person.interests)}` : "";
  const intent = extractIntent(person.notes);
  const parts = [likes, intent ? `${likes ? "and " : `${first} `}wants to ${intent.verbPhrase}` : ""]
    .filter(Boolean)
    .join(" ");
  return parts ? `${parts}. Here are three ways to open.` : "Here are three ways to open.";
}

/**
 * Re-derive every person's cadence from the closeness rules and move their
 * next reach-out so the gap since last contact stays the same. Returns only
 * the people whose values actually change.
 */
export function applyCadenceRules(
  people: Person[],
  settings: Settings,
): { id: string; patch: Patch<Person> }[] {
  const out: { id: string; patch: Patch<Person> }[] = [];
  for (const p of people) {
    const cadenceDays = cadenceFor(p.closeness, settings);
    if (cadenceDays === p.cadenceDays) continue;
    // Last contact = the old next date minus the old cadence.
    const lastContact = addDays(p.nextReachOutAt, -p.cadenceDays);
    out.push({
      id: p.id,
      patch: { cadenceDays, nextReachOutAt: addDays(lastContact, cadenceDays).toISOString() },
    });
  }
  return out;
}

/** The sample message shown in Settings, built from the current rules. */
export function previewNudge(person: Person | undefined, settings: Settings): string {
  if (!person) return "Recall: It's been a while since you met someone new. Say hi to whoever's due.";
  const first = firstName(person.name);
  const gap = cadenceFor(person.closeness, settings);
  const weeks = Math.round(gap / 7);
  const since = gap < 14 ? `${gap} days` : weeks === 4 ? "a month" : `${weeks} weeks`;
  if (!settings.aiIdeasEnabled || person.interests.length === 0) {
    return `Recall: It's been ${since} since you met ${first}. Want to say hi this week?`;
  }
  const interest = person.interests[0];
  const idea =
    interest === "boba"
      ? "Want to grab some this week?"
      : interest === "tennis"
        ? "Up for a hit this weekend?"
        : `Ask how it's going?`;
  return `Recall: It's been ${since} since you met ${first}. ${first} is into ${interest}. ${idea}`;
}

export type NotificationKind = "due" | "event" | "follow-up" | "reminder";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  subtitle: string;
  href: string;
  at: ISODate;
  personId?: string;
}

/**
 * Everything the bell should show: overdue/due reach-outs, life events in
 * the next week, events in the past week to follow up on, and general
 * reminders. Most urgent first.
 */
export function notificationItems(
  people: Person[],
  reminders: AppReminder[],
  now: Date,
): NotificationItem[] {
  const items: NotificationItem[] = [];
  for (const p of people) {
    const first = firstName(p.name);
    const up = upcomingLifeEvent(p, now, 7);
    if (up) {
      items.push({
        id: `ev_${p.id}_${up.id}`,
        kind: "event",
        title: `${first} has ${up.text.toLowerCase().includes("interview") ? "an interview" : "something coming up"}`,
        subtitle: eventPhrase(up),
        href: `/people/${p.id}/nudge`,
        at: up.date,
        personId: p.id,
      });
    }
    const past = recentLifeEvent(p, now, 7);
    if (past) {
      items.push({
        id: `fu_${p.id}_${past.id}`,
        kind: "follow-up",
        title: `Ask ${first} how it went`,
        subtitle: past.text,
        href: `/people/${p.id}/nudge`,
        at: past.date,
        personId: p.id,
      });
    }
    if (isDue(p, now)) {
      const d = -daysUntil(p.nextReachOutAt, now);
      items.push({
        id: `due_${p.id}`,
        kind: "due",
        title: `Reach out to ${first}`,
        subtitle: d === 0 ? "Due today" : `${d} day${d === 1 ? "" : "s"} overdue`,
        href: `/people/${p.id}/nudge`,
        at: p.nextReachOutAt,
        personId: p.id,
      });
    }
  }
  for (const r of reminders) {
    items.push({
      id: `rem_${r.id}`,
      kind: "reminder",
      title: r.title,
      subtitle: new Date(r.at).toLocaleString("en-US", {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      }),
      href: r.href ?? "/",
      at: r.at,
    });
  }
  const rank: Record<NotificationKind, number> = { due: 0, event: 1, "follow-up": 2, reminder: 3 };
  return items.sort(
    (a, b) => rank[a.kind] - rank[b.kind] || new Date(a.at).getTime() - new Date(b.at).getTime(),
  );
}

/** The next person to nudge after `excludeId`, for the "Next up" link. */
export function nextUp(
  items: NotificationItem[],
  excludeId: string,
): NotificationItem | undefined {
  return items.find((i) => i.personId && i.personId !== excludeId);
}
