import { daysUntil } from "@/domain/dates";
import { extractIntent } from "@/domain/nudges";
import type { Intro, LifeEvent, Me, NudgeKind, NudgeSuggestion, Person } from "@/domain/types";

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
  /** Up to three ready-to-send openers built from their interests and notes. */
  suggestNudges(person: Person, me: Me): Promise<NudgeSuggestion[]>;
  /** "Give-first" messages for an upcoming life event: good luck, offer help, follow up. */
  suggestGiveFirst(person: Person, event: LifeEvent): Promise<NudgeSuggestion[]>;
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

const PROMPT_STOPWORDS = new Set([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "today", "tonight", "tomorrow", "weekend", "week", "morning", "afternoon", "evening", "night",
  "after", "before", "class", "session", "this", "that", "with", "and", "the", "for", "some", "lets",
]);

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

    // "met at the robotics mixer" → "Robotics mixer". Only a meeting verb or
    // "at the" counts, so "great at tennis" is not mistaken for a place. Stops
    // at punctuation or a clause break so "at the mixer. Priya introduced us"
    // stays clean.
    const where = t.match(
      /\b(?:(?:met|meet|was|were|ran into \w+|bumped into \w+)\s+at|at the)\s+(?:the\s+)?([^.,;!?]+?)(?=\s+(?:and|with|through|via|who)\b|[.,;!?]|$)/i,
    );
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
    const place = person.place.label.replace(/^the /i, "");
    const push = (kind: NudgeKind, label: string, text: string) =>
      out.push({ id: `n_${person.id}_${out.length + 1}`, personId: person.id, kind, label, text });

    // Something they said they want to do is the best opener we have.
    const intent = extractIntent(person.notes);
    if (intent) {
      const thing = intent.thing;
      const noun = thing.split(/\s+/).at(-1) ?? "project";
      push(
        "generic",
        `Ask about the ${noun}`,
        `Hey ${first}! Did you ever start that ${thing}? I'd love to hear how it's going.`,
      );
    }

    // A recent life event is worth a follow-up before any interest talk.
    const now = this.now();
    const past = (person.lifeEvents ?? [])
      .map((e) => ({ e, d: daysUntil(e.date, now) }))
      .find(({ d }) => d < 0 && d >= -7);
    if (past) {
      push("life-event", "Follow up", `How did the ${past.e.text.toLowerCase()} go? Been thinking about it.`);
    }

    if (person.interests.includes("boba")) {
      push("activity", "Boba invite", `Boba after class Thursday? I know a spot near the ${place}.`);
    }
    if (shared.includes("tennis")) {
      push(
        "activity",
        "Shared interest: tennis",
        "Want to hit some balls this weekend? Courts are free Saturday morning.",
      );
    }
    if (person.interests.includes("podcasts") && !intent) {
      push("podcast", "Podcast swap", "Heard any good episodes lately? I need something for the walk to class.");
    }
    if (person.interests.includes("film analysis") || person.interests.includes("film club")) {
      push("activity", "Film night", "Film club this week? I still owe you a hot take on the last one.");
    }
    if (person.interests.includes("hiking")) {
      push("activity", "Hike", "Up for a Saturday hike? Weather looks good this weekend.");
    }
    for (const i of person.interests) {
      if (out.length >= 3) break;
      if (["boba", "tennis", "podcasts", "film analysis", "film club", "hiking"].includes(i)) continue;
      push("generic", `Ask about ${i}`, `How's the ${i} stuff going? Still want to hear more about it.`);
    }

    if (out.length === 0) {
      push("generic", "Check in", `Hey ${first}, it's been a while — how have things been since ${place}?`);
    }
    return out.slice(0, 3);
  }

  async suggestGiveFirst(person: Person, event: LifeEvent): Promise<NudgeSuggestion[]> {
    const first = person.name.split(" ")[0];
    const dayLong = new Date(event.date).toLocaleDateString("en-US", { weekday: "long" });
    const isInterview = /interview/i.test(event.text);
    const topic = person.interests.find((i) => ["fintech", "investing", "robotics", "startups"].includes(i));
    const mk = (n: number, label: string, text: string): NudgeSuggestion => ({
      id: `g_${person.id}_${n}`,
      personId: person.id,
      kind: "life-event",
      label,
      text,
    });
    return [
      mk(1, "Good luck", `Thinking of you for ${dayLong}. You've got this, ${first}.`),
      mk(
        2,
        isInterview ? "Offer practice" : "Offer help",
        isInterview
          ? `Want to run through a few ${topic ? `${topic} ` : ""}questions before ${dayLong}? I'm free tomorrow after class.`
          : `Anything I can do to help before ${dayLong}? Happy to lend a hand.`,
      ),
      mk(3, "Follow up after", "Tell me how it goes. Coffee's on me after."),
    ];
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
    // Day and time words say when, not who: "Film night Friday" should not
    // pull in everyone whose notes mention a night or a Friday.
    const words = prompt
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length > 2 && !PROMPT_STOPWORDS.has(w));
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
        // A close friend edges ahead of an equal match, but closeness alone
        // is not a reason to suggest someone for an unrelated plan.
        if (score > 0 && person.closeness === "close") score += 1;
        return { person, score, reasons };
      })
      .filter((g) => g.score > 0)
      .sort((a, b) => b.score - a.score);
  }
}
