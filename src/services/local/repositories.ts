import { isDue } from "@/domain/dates";
import type {
  AppReminder,
  Gathering,
  Intro,
  MixerSession,
  NewGathering,
  NewIntro,
  NewPerson,
  Patch,
  Person,
  Settings,
} from "@/domain/types";
import { DEFAULT_SETTINGS, seedGatherings, seedIntros, seedPeople } from "../seed";
import type {
  ChangeSource,
  GatheringRepository,
  IntroRepository,
  MixerRepository,
  PeopleRepository,
  PeopleSearchFilters,
  ReminderRepository,
  Seedable,
  SettingsRepository,
} from "../repositories";
import { defaultStorage, type KeyValueStorage } from "./storage";

/** Bump when the shape of the stored document changes. */
export const STORAGE_KEY = "recall.v1";

interface Document {
  /** True once demo data has been loaded; an emptied notebook stays empty. */
  seeded: boolean;
  people: Person[];
  intros: Intro[];
  gatherings: Gathering[];
  settings: Settings;
  reminders: AppReminder[];
  mixer?: MixerSession;
}

function emptyDocument(): Document {
  return {
    seeded: false,
    people: [],
    intros: [],
    gatherings: [],
    settings: { ...DEFAULT_SETTINGS },
    reminders: [],
  };
}

function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * One in-memory document persisted to storage under STORAGE_KEY. All four
 * local repositories share it so a single change notification covers them.
 */
export class LocalStore implements ChangeSource, Seedable {
  private doc: Document;
  private listeners = new Set<() => void>();

  constructor(
    private storage: KeyValueStorage = defaultStorage(),
    private now: () => Date = () => new Date(),
  ) {
    this.doc = this.load();
  }

  // --- persistence -------------------------------------------------------

  private load(): Document {
    const raw = this.storage.get(STORAGE_KEY);
    if (!raw) return emptyDocument();
    try {
      const parsed = JSON.parse(raw) as Partial<Document>;
      // New keys get their defaults when loading an older document. A
      // document written before `seeded` existed counts as seeded if it has people.
      return {
        ...emptyDocument(),
        ...parsed,
        seeded: parsed.seeded ?? (parsed.people?.length ?? 0) > 0,
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      };
    } catch {
      return emptyDocument();
    }
  }

  private commit() {
    this.storage.set(STORAGE_KEY, JSON.stringify(this.doc));
    this.listeners.forEach((l) => l());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // --- demo data ---------------------------------------------------------

  async seed() {
    if (this.doc.seeded) return;
    // Someone may have added themselves via the public page before the
    // owner ever opened the app: keep what's there and add the demo data.
    const existing = this.doc.people;
    await this.reset();
    if (existing.length) {
      this.doc.people.push(...existing);
      this.commit();
    }
  }

  async reset() {
    const now = this.now();
    this.doc = {
      ...emptyDocument(),
      seeded: true,
      people: seedPeople(now),
      intros: seedIntros(now),
      gatherings: seedGatherings(now),
      settings: this.freshSettings(),
    };
    this.commit();
  }

  async clear() {
    this.doc = { ...emptyDocument(), seeded: true, settings: this.freshSettings() };
    this.commit();
  }

  /** Defaults, keeping the demo preferences that aren't "data". */
  private freshSettings(): Settings {
    const { showMockBadges, welcomeSeenAt } = this.doc.settings;
    return { ...DEFAULT_SETTINGS, showMockBadges, welcomeSeenAt };
  }

  // --- repositories ------------------------------------------------------

  readonly people: PeopleRepository = {
    list: async () => [...this.doc.people],
    get: async (id) => this.doc.people.find((p) => p.id === id),
    create: async (input: NewPerson) => {
      const person: Person = { ...input, id: newId("p"), createdAt: this.now().toISOString() };
      this.doc.people.push(person);
      this.commit();
      return person;
    },
    update: async (id, patch: Patch<Person>) => {
      const idx = this.indexOf(this.doc.people, id, "Person");
      const updated = { ...this.doc.people[idx], ...patch, id };
      this.doc.people[idx] = updated;
      this.commit();
      return updated;
    },
    updateMany: async (updates) => {
      for (const { id, patch } of updates) {
        const idx = this.indexOf(this.doc.people, id, "Person");
        this.doc.people[idx] = { ...this.doc.people[idx], ...patch, id };
      }
      if (updates.length > 0) this.commit();
    },
    delete: async (id) => {
      this.doc.people = this.doc.people
        .filter((p) => p.id !== id)
        // Nobody can be "introduced by" someone who no longer exists.
        .map((p) => (p.introducedById === id ? { ...p, introducedById: undefined } : p));
      this.doc.intros = this.doc.intros.filter((i) => i.personAId !== id && i.personBId !== id);
      this.doc.gatherings = this.doc.gatherings.map((g) => ({
        ...g,
        invitedPersonIds: g.invitedPersonIds.filter((pid) => pid !== id),
      }));
      this.commit();
    },
    search: async (query, filters: PeopleSearchFilters = {}) => {
      const q = query.trim().toLowerCase();
      const now = this.now();
      return this.doc.people.filter((p) => {
        if (filters.closeness?.length && !filters.closeness.includes(p.closeness)) return false;
        if (filters.source && p.source !== filters.source) return false;
        if (filters.dueOnly && !isDue(p, now)) return false;
        if (
          filters.interests?.length &&
          !filters.interests.some((i) => p.interests.map(lower).includes(lower(i)))
        ) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          p.name,
          p.howMet,
          p.place.label,
          p.notes,
          p.bio ?? "",
          ...p.interests,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    },
  };

  readonly intros: IntroRepository = {
    list: async () => [...this.doc.intros],
    get: async (id) => this.doc.intros.find((i) => i.id === id),
    create: async (input: NewIntro) => {
      const intro: Intro = { ...input, id: newId("i"), createdAt: this.now().toISOString() };
      this.doc.intros.push(intro);
      this.commit();
      return intro;
    },
    update: async (id, patch: Patch<Intro>) => {
      const idx = this.indexOf(this.doc.intros, id, "Intro");
      const updated = { ...this.doc.intros[idx], ...patch, id };
      this.doc.intros[idx] = updated;
      this.commit();
      return updated;
    },
    delete: async (id) => {
      this.doc.intros = this.doc.intros.filter((i) => i.id !== id);
      this.commit();
    },
  };

  readonly gatherings: GatheringRepository = {
    list: async () => [...this.doc.gatherings],
    get: async (id) => this.doc.gatherings.find((g) => g.id === id),
    create: async (input: NewGathering) => {
      const gathering: Gathering = {
        ...input,
        id: newId("g"),
        createdAt: this.now().toISOString(),
      };
      this.doc.gatherings.push(gathering);
      this.commit();
      return gathering;
    },
    update: async (id, patch: Patch<Gathering>) => {
      const idx = this.indexOf(this.doc.gatherings, id, "Gathering");
      const updated = { ...this.doc.gatherings[idx], ...patch, id };
      this.doc.gatherings[idx] = updated;
      this.commit();
      return updated;
    },
    delete: async (id) => {
      this.doc.gatherings = this.doc.gatherings.filter((g) => g.id !== id);
      this.commit();
    },
  };

  readonly mixer: MixerRepository = {
    get: async () => this.doc.mixer,
    save: async (session) => {
      this.doc.mixer = session;
      this.commit();
      return session;
    },
    clear: async () => {
      delete this.doc.mixer;
      this.commit();
    },
  };

  readonly reminders: ReminderRepository = {
    list: async () => [...this.doc.reminders],
    create: async (input) => {
      const reminder: AppReminder = { ...input, id: newId("r") };
      this.doc.reminders.push(reminder);
      this.commit();
      return reminder;
    },
    delete: async (id) => {
      this.doc.reminders = this.doc.reminders.filter((r) => r.id !== id);
      this.commit();
    },
  };

  readonly settings: SettingsRepository = {
    get: async () => ({ ...this.doc.settings }),
    update: async (patch) => {
      this.doc.settings = { ...this.doc.settings, ...patch };
      this.commit();
      return { ...this.doc.settings };
    },
  };

  private indexOf<T extends { id: string }>(items: T[], id: string, kind: string): number {
    const idx = items.findIndex((x) => x.id === id);
    if (idx === -1) throw new Error(`${kind} ${id} not found`);
    return idx;
  }
}

const lower = (s: string) => s.toLowerCase();
