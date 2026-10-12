/** ISO-8601 timestamp string, e.g. "2026-10-11T14:30:00.000Z". */
export type ISODate = string;

export type Closeness = "close" | "friend" | "new";

export type LinkKind =
  | "linkedin"
  | "tiktok"
  | "snapchat"
  | "instagram"
  | "phone"
  | "email"
  | "other";

export interface Link {
  kind: LinkKind;
  value: string;
}

export interface Place {
  label: string;
  lat?: number;
  lng?: number;
}

export interface LifeEvent {
  id: string;
  text: string;
  date: ISODate;
}

/** Something you promised or meant to follow up on with this person. */
export interface OpenLoop {
  id: string;
  text: string;
  createdAt: ISODate;
  doneAt?: ISODate;
}

export interface Person {
  id: string;
  name: string;
  metAt: ISODate;
  place: Place;
  howMet: string;
  introducedById?: string;
  interests: string[];
  /** Private to the owner; never shown to the person themselves. */
  notes: string;
  /** Written by the person themselves via an "add me" link. */
  bio?: string;
  links?: Link[];
  /** "me" = captured by the owner; "self-added" = submitted by the person. */
  source: "me" | "self-added";
  closeness: Closeness;
  cadenceDays: number;
  nextReachOutAt: ISODate;
  lifeEvents?: LifeEvent[];
  openLoops?: OpenLoop[];
  createdAt: ISODate;
}

export type IntroStatus = "pending" | "yes" | "no";

export interface Intro {
  id: string;
  personAId: string;
  personBId: string;
  reason: string;
  /** The exact text each person is asked with. */
  message?: string;
  statusA: IntroStatus;
  statusB: IntroStatus;
  createdAt: ISODate;
}

export interface Gathering {
  id: string;
  title: string;
  invitedPersonIds: string[];
  createdAt: ISODate;
}

export type RecapMode = "before-events" | "when-nearby" | "never";

export interface Settings {
  defaultCadenceDays: number;
  cadenceByCloseness: Record<Closeness, number>;
  aiIdeasEnabled: boolean;
  weeklyDigest: boolean;
  /** 24h "HH:MM" local times. */
  quietHours: { start: string; end: string };
  quietHoursEnabled: boolean;
  /** MOCK: no biometrics; the app shows a lock screen on reopen instead. */
  faceLock: boolean;
  recapMode: RecapMode;
  /** Suggested-intro pairs the user said "Not now" to, as sorted "idA|idB" keys. */
  dismissedIntroPairs: string[];
  /** Demo: label simulated features in the UI. */
  showMockBadges: boolean;
  /** Demo: show the intro cards and the (mock) sign-in on every launch. */
  launchFlow: boolean;
}

/** Everything the owner can export; see services/backup.ts. */
export interface Backup {
  app: string;
  version: 1;
  exportedAt: ISODate;
  me: Me;
  people: Person[];
  intros: Intro[];
  gatherings: Gathering[];
  settings: Settings;
  reminders: AppReminder[];
}

export type NudgeKind = "podcast" | "activity" | "life-event" | "generic";

export interface NudgeSuggestion {
  id: string;
  personId: string;
  kind: NudgeKind;
  label: string;
  text: string;
}

/** One quick utterance captured during a mixer, waiting to be reviewed. */
export interface MixerQueueItem {
  id: string;
  /** Undefined when no name could be heard → "Fix name". */
  name?: string;
  /** The one thing remembered about them, e.g. "drums in band". */
  fact: string;
  /** Raw transcript, kept for re-parsing in review. */
  transcript: string;
  createdAt: ISODate;
}

export interface MixerSession {
  id: string;
  title: string;
  place: Place;
  startedAt: ISODate;
  queue: MixerQueueItem[];
  /** People already saved from this session. */
  savedCount: number;
}

/** A general in-app reminder not tied to one person. */
export interface AppReminder {
  id: string;
  title: string;
  at: ISODate;
  /** Where tapping the reminder goes. */
  href?: string;
}

/** The app owner. There is exactly one. */
export interface Me {
  name: string;
  handle: string;
  interests: string[];
}

/** Patch type used by repository update() methods. */
export type Patch<T extends { id: string }> = Partial<Omit<T, "id">>;

/** Input for create(): everything except the server-assigned fields. */
export type NewPerson = Omit<Person, "id" | "createdAt">;
export type NewIntro = Omit<Intro, "id" | "createdAt">;
export type NewGathering = Omit<Gathering, "id" | "createdAt">;
