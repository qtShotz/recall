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
  createdAt: ISODate;
}

export type IntroStatus = "pending" | "yes" | "no";

export interface Intro {
  id: string;
  personAId: string;
  personBId: string;
  reason: string;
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
  faceLock: boolean;
  recapMode: RecapMode;
}

export type NudgeKind = "podcast" | "activity" | "life-event" | "generic";

export interface NudgeSuggestion {
  id: string;
  personId: string;
  kind: NudgeKind;
  label: string;
  text: string;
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
