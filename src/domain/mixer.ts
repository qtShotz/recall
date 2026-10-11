import type { ISODate } from "./types";

export interface Utterance {
  name?: string;
  fact: string;
}

/** Up to three name-like words. Speech transcripts are often lowercase. */
const NAME_WORDS = /^([A-Za-z][a-z'-]+(?:\s[A-Za-z][a-z'-]+){0,2})\b/;
/** Words that start a description rather than a name. */
const NOT_A_NAME =
  /^(tall|short|the|a|an|some|that|this|guy|girl|someone|person|one|two|new|my|her|his|their)$/i;

const titleCase = (s: string) =>
  s
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

/**
 * Splits a mixer utterance like "Dana, drums in band" into a name and the
 * one fact. The head before a comma, dash or "who"/"she"/"he" is the name
 * when it is one to three plain words (case doesn't matter — the Web Speech
 * API often returns lowercase); anything else is a fact with no name.
 */
export function parseUtterance(text: string): Utterance {
  const t = text.trim().replace(/[.!?]+$/, "");
  if (!t) return { fact: "" };

  const split = t.match(/^(.+?)\s*(?:,|—|-|:|\bwho\b|\bshe\b|\bhe\b|\bthey\b)\s*(.+)$/i);
  if (split) {
    const head = split[1].trim();
    const rest = split[2].trim();
    const name = head.match(NAME_WORDS);
    if (name && name[1].length === head.length && !NOT_A_NAME.test(head.split(/\s+/)[0])) {
      return { name: titleCase(name[1]), fact: rest };
    }
    return { fact: t };
  }

  // No separator: "Dana plays drums" → name Dana, fact "plays drums". Only a
  // Capitalized lead word counts here; lowercase would swallow any sentence.
  const lead = t.match(/^([A-Z][a-z'-]+(?:\s[A-Z][a-z'-]+)?)\b/);
  if (lead && lead[1].length < t.length && !NOT_A_NAME.test(lead[1].split(/\s+/)[0])) {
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
