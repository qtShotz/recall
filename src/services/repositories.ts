import type {
  AppReminder,
  Closeness,
  Gathering,
  MixerSession,
  Intro,
  NewGathering,
  NewIntro,
  NewPerson,
  Patch,
  Person,
  Settings,
} from "@/domain/types";

/**
 * Repository interfaces. Every method is async so a network-backed
 * implementation (Supabase etc.) can replace the local one without
 * touching screens or hooks.
 */

export interface PeopleSearchFilters {
  closeness?: Closeness[];
  interests?: string[];
  source?: Person["source"];
  /** Only people whose nextReachOutAt is now or in the past. */
  dueOnly?: boolean;
}

export interface PeopleRepository {
  list(): Promise<Person[]>;
  get(id: string): Promise<Person | undefined>;
  create(input: NewPerson): Promise<Person>;
  update(id: string, patch: Patch<Person>): Promise<Person>;
  /** Several updates in one write (one change notification). */
  updateMany(updates: { id: string; patch: Patch<Person> }[]): Promise<void>;
  delete(id: string): Promise<void>;
  search(query: string, filters?: PeopleSearchFilters): Promise<Person[]>;
}

export interface IntroRepository {
  list(): Promise<Intro[]>;
  get(id: string): Promise<Intro | undefined>;
  create(input: NewIntro): Promise<Intro>;
  update(id: string, patch: Patch<Intro>): Promise<Intro>;
  delete(id: string): Promise<void>;
}

export interface GatheringRepository {
  list(): Promise<Gathering[]>;
  get(id: string): Promise<Gathering | undefined>;
  create(input: NewGathering): Promise<Gathering>;
  update(id: string, patch: Patch<Gathering>): Promise<Gathering>;
  delete(id: string): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<Settings>;
  update(patch: Partial<Settings>): Promise<Settings>;
}

/** The one in-progress mixer session (or none). */
export interface MixerRepository {
  get(): Promise<MixerSession | undefined>;
  save(session: MixerSession): Promise<MixerSession>;
  clear(): Promise<void>;
}

export interface ReminderRepository {
  list(): Promise<AppReminder[]>;
  create(input: Omit<AppReminder, "id">): Promise<AppReminder>;
  delete(id: string): Promise<void>;
}

/** Lets hooks re-render when any repository changes. */
export interface ChangeSource {
  subscribe(listener: () => void): () => void;
}

/** Demo-data controls, available on implementations that support them. */
export interface Seedable {
  /** Load demo data if the store is empty. */
  seed(): Promise<void>;
  /** Wipe everything and reload demo data. */
  reset(): Promise<void>;
  /** Wipe everything and leave the notebook empty (it stays empty on reload). */
  clear(): Promise<void>;
}
