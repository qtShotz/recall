import { daysUntil } from "@/domain/dates";
import type { Intro, Me, NudgeKind, NudgeSuggestion, Person } from "@/domain/types";

/** What parseNote() can pull out of a free-text capture. */
export interface PersonDraft {
  name?: string;
  interests: string[];
  howMet?: string;
  introducerName?: string;
  /** What they said they want to do, e.g. "start a campus startups podcast". */
  intent?: string;
}

export type IntroCandidate = Omit<Intro, "id" | "createdAt" | "statusA" | "statusB">;

export interface GuestSuggestion {
  person: Person;
  score: number;
  reasons: string[];
}

export interface AiService {
  parseNote(text: string): Promise<PersonDraft>;
  suggestNudges(person: Person, me: Me): Promise<NudgeSuggestion[]>;
  /** Pairs of people who don't know each other but share something. */
  suggestIntro(people: Person[]): Promise<IntroCandidate[]>;
  /** Ranks `people` by fit for a gathering described by `prompt`. */
  suggestGuests(prompt: string, people: Person[]): Promise<GuestSuggestion[]>;
}

// ---------------------------------------------------------------------------
// MOCK: rule-based AI. No network. Produces believable output for the seed
// data; a Claude-backed implementation will replace it in src/services/index.ts.
// ---------------------------------------------------------------------------

/** Keywords → canonical interest. Order matters: longer phrases first. */
const INTEREST_KEYWORDS: [RegExp, string][] = [
  [/\bfilm (analysis|club|nights?)\b|\bmovies?\b|\bcinema\b/i, "film analysis"],
  [/\bpodcasts?\b/i, "podcasts"],
  [/\brobotics?\b|\bdrones?\b/i, "robotics"],
  [/\btennis\b/i, "tennis"],
  [/\bboba\b|\bbubble tea\b/i, "boba"],
  [/\bstartups?\b|\bfounders?\b/i, "startups"],
  [/\binvest(ing|ment|or)s?\b|\bstocks?\b/i, "investing"],
  [/\bfintech\b/i, "fintech"],
  [/\bband\b|\bdrums?\b|\bmusic\b/i, "band"],
  [/\bhik(e|es|ing)\b/i, "hiking"],
  [/\bcoffee\b/i, "coffee"],
  [/\bscreenwriting\b|\bscripts?\b/i, "screenwriting"],
  [/\bbasketball\b/i, "basketball"],
  [/\bclimbing\b/i, "climbing"],
  [/\bcooking\b/i, "cooking"],
  [/\bgaming\b|\bvideo games?\b/i, "gaming"],
];

const NAME = "([A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)";

export class MockAiService implements AiService {
  constructor(private now: () => Date = () => new Date()) {}

  async parseNote(text: string): Promise<PersonDraft> {
    const draft: PersonDraft = { interests: [] };
    const t = text.trim();

    // Verbs are matched case-insensitively by hand; NAME itself must stay
    // case-sensitive so we only capture Capitalized words.
    const intro =
      t.match(new RegExp(`(?:[Ii]ntroduced (?:to me )?by|[Tt]hrough|[Vv]ia)\\s+${NAME}`)) ??
      t.match(new RegExp(`${NAME} introduced (?:us|me)`));
    if (intro) draft.introducerName = intro[1];

    const name =
      t.match(
        new RegExp(`\\b(?:[Mm]et|[Mm]eet|[Tt]his is|[Tt]alked to|[Cc]hatted with)\\s+${NAME}`),
      ) ?? t.match(new RegExp(`^${NAME}\\b`));
    if (name && name[1] !== draft.introducerName) draft.name = name[1];

    // "met at the robotics mixer" → "Robotics mixer"; stops at punctuation
    // or a clause break so "at the mixer. Priya introduced us" stays clean.
    const where = t.match(/\b(?:met|was|were)?\s*at\s+(?:the\s+)?([^.,;!?]+?)(?=\s+(?:and|with|through|via|who)\b|[.,;!?]|$)/i);
    if (where) {
      const w = where[1].trim();
      draft.howMet = w.charAt(0).toUpperCase() + w.slice(1);
    }

    const intent = t.match(/\b(?:wants? to|planning to|trying to|hoping to)\s+([^.;,]+)/i);
    if (intent) draft.intent = intent[1].trim();

    for (const [re, interest] of INTEREST_KEYWORDS) {
      if (re.test(t) && !draft.interests.includes(interest)) draft.interests.push(interest);
    }
    return draft;
  }

  async suggestNudges(person: Person, me: Me): Promise<NudgeSuggestion[]> {
    const out: NudgeSuggestion[] = [];
    const first = person.name.split(" ")[0];
    const shared = person.interests.filter((i) => me.interests.includes(i));
    const push = (kind: NudgeKind, label: string, text: string) =>
      out.push({ id: `n_${person.id}_${out.length + 1}`, personId: person.id, kind, label, text });

    // Something they said they want to do is the best opener we have.
    const intent = person.notes.match(
      /\bwants? to (?:start|build|launch|make|run|open)?\s*(?:a|an|the)?\s*([^.;,\n]+)/i,
    );
    if (intent) {
      push("generic", "Ask about it", `Ask how the ${intent[1].trim()} is going.`);
    }

    const now = this.now();
    for (const ev of person.lifeEvents ?? []) {
      const d = daysUntil(ev.date, now);
      if (d >= 0 && d <= 7) {
        push("life-event", "Coming up", `Wish ${first} luck — ${ev.text.toLowerCase()}.`);
      } else if (d < 0 && d >= -21) {
        push("life-event", "Follow up", `Ask ${first} how it went: ${ev.text.toLowerCase()}.`);
      }
    }

    if (person.interests.includes("podcasts")) {
      push(
        "podcast",
        "Send an episode",
        `Send ${first} a podcast episode about ${person.interests.find((i) => i !== "podcasts") ?? "startups"}.`,
      );
    }
    if (shared.includes("tennis")) {
      push("activity", "Play tennis", `Ask ${first} to hit at the courts this weekend.`);
    }
    if (shared.includes("boba") || person.interests.includes("boba")) {
      push("activity", "Grab boba", `Invite ${first} for boba near the Student Union.`);
    }
    if (person.interests.includes("film analysis")) {
      push("activity", "Film night", `See if ${first} wants to catch a film this week.`);
    }
    if (person.interests.includes("hiking")) {
      push("activity", "Go hiking", `Plan a Saturday hike with ${first}.`);
    }

    if (out.length === 0) {
      push("generic", "Check in", `Ask ${first} how ${person.interests[0] ?? "things"} is going.`);
    }
    return out.slice(0, 4);
  }

  async suggestIntro(people: Person[]): Promise<IntroCandidate[]> {
    const out: IntroCandidate[] = [];
    for (let i = 0; i < people.length; i++) {
      for (let j = i + 1; j < people.length; j++) {
        const a = people[i];
        const b = people[j];
        if (a.introducedById === b.id || b.introducedById === a.id) continue;
        const shared = a.interests.filter((x) => b.interests.includes(x));
        if (shared.length === 0) continue;
        out.push({
          personAId: a.id,
          personBId: b.id,
          reason: `Both into ${shared.join(" and ")}.`,
        });
      }
    }
    return out;
  }

  async suggestGuests(prompt: string, people: Person[]): Promise<GuestSuggestion[]> {
    const words = prompt
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length > 2);
    const promptInterests = INTEREST_KEYWORDS.filter(([re]) => re.test(prompt)).map(([, i]) => i);

    return people
      .map((person) => {
        const reasons: string[] = [];
        let score = 0;
        for (const interest of person.interests) {
          if (promptInterests.includes(interest)) {
            score += 3;
            reasons.push(`Into ${interest}`);
          } else if (words.some((w) => interest.includes(w))) {
            score += 2;
            reasons.push(`Into ${interest}`);
          }
        }
        const blob = `${person.notes} ${person.bio ?? ""} ${person.howMet}`.toLowerCase();
        const hits = words.filter((w) => blob.includes(w));
        if (hits.length) {
          score += hits.length;
          reasons.push(`Notes mention ${hits.slice(0, 2).join(", ")}`);
        }
        if (person.closeness === "close") score += 1;
        return { person, score, reasons };
      })
      .filter((g) => g.score > 0)
      .sort((a, b) => b.score - a.score);
  }
}
