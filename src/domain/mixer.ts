import type { ISODate } from "./types";

export interface Utterance {
  name?: string;
  fact: string;
}

const CAP_NAME = /^([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\b/;

/**
 * Splits a mixer utterance like "Dana, drums in band" into a name and the
 * one fact. A leading Capitalized word (or two) before a comma, dash or
 * "who"/"she"/"he" is the name; anything else is just a fact with no name.
 */
export function parseUtterance(text: string): Utterance {
  const t = text.trim().replace(/[.!?]+$/, "");
  if (!t) return { fact: "" };

  const split = t.match(/^(.+?)\s*(?:,|—|-|:|\bwho\b|\bshe\b|\bhe\b|\bthey\b)\s*(.+)$/i);
  if (split) {
    const head = split[1].trim();
    const rest = split[2].trim();
    const name = head.match(CAP_NAME);
    if (name && name[1].length === head.length) return { name: name[1], fact: rest };
    return { fact: t };
  }

  // No separator: "Dana plays drums" → name Dana, fact "plays drums".
  const lead = t.match(CAP_NAME);
  if (lead && lead[1].length < t.length && !/^(tall|short|the|a|an|some)$/i.test(lead[1])) {
    return { name: lead[1], fact: t.slice(lead[1].length).trim() };
  }
  return { fact: t };
}

/** "0m", "12m", "1h 12m" */
export function formatElapsed(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60_000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** Tonight at 21:00 local time; if it's already past 9 PM, tomorrow at 9 PM. */
export function tonightAt9pm(now: Date): ISODate {
  const d = new Date(now);
  d.setHours(21, 0, 0, 0);
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
  return d.toISOString();
}

/** "Today · 4:12 PM", "Yesterday · 9:30 AM", "Sat, Oct 4 · 7:00 PM" */
export function formatMetAt(iso: ISODate, now: Date): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const sameDay = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const day = sameDay
    ? "Today"
    : d.toDateString() === yesterday.toDateString()
      ? "Yesterday"
      : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `${day} · ${time}`;
}
