"use client";

import { create } from "zustand";
import type {
  AppReminder,
  Gathering,
  Intro,
  MixerSession,
  Person,
  Settings,
} from "@/domain/types";
import { services } from "@/services";
import { DEFAULT_SETTINGS } from "@/services/seed";

/**
 * A small zustand cache in front of the repositories. It loads once, seeds
 * demo data when empty, and reloads whenever any repository writes, so every
 * hook re-renders on change without screens touching the repositories.
 */
interface DataState {
  loaded: boolean;
  /**
   * "Now" as seen by the screens. Set on the client in refresh(); the epoch
   * placeholder keeps the server prerender deterministic (Next.js forbids
   * `new Date()` during prerender of client components).
   */
  now: Date;
  people: Person[];
  intros: Intro[];
  gatherings: Gathering[];
  settings: Settings;
  reminders: AppReminder[];
  mixer?: MixerSession;
  /**
   * MOCK: Face lock. True on open when settings.faceLock is set; the lock
   * screen's Unlock button stands in for Face ID. Session only.
   */
  locked: boolean;
  /** The intro cards are showing (every launch while settings.launchFlow is on, or replayed). */
  welcomeOpen: boolean;
  /** MOCK: demo sign-in. Session only; false on launch while settings.launchFlow is on. */
  signedIn: boolean;
  refresh: () => Promise<void>;
}

export const useDataStore = create<DataState>((set) => ({
  loaded: false,
  now: new Date(0),
  people: [],
  intros: [],
  gatherings: [],
  settings: DEFAULT_SETTINGS,
  reminders: [],
  mixer: undefined,
  locked: false,
  welcomeOpen: false,
  signedIn: true,
  refresh: async () => {
    const [people, intros, gatherings, settings, reminders, mixer] = await Promise.all([
      services.people.list(),
      services.intros.list(),
      services.gatherings.list(),
      services.settings.get(),
      services.reminders.list(),
      services.mixer.get(),
    ]);
    set({
      loaded: true,
      now: new Date(),
      people,
      intros,
      gatherings,
      settings,
      reminders,
      mixer,
    });
  },
}));

let started = false;

/** Idempotent: seeds demo data if needed, loads, and subscribes to changes. */
export function ensureStarted() {
  if (started || typeof window === "undefined") return;
  started = true;
  const { refresh } = useDataStore.getState();
  void (async () => {
    await services.demo?.seed();
    // Decided once per open, not on every refresh, and before any content
    // renders so a locked notebook never flashes.
    const settings = await services.settings.get();
    useDataStore.setState({
      locked: settings.faceLock,
      welcomeOpen: settings.launchFlow,
      signedIn: !settings.launchFlow,
    });
    await refresh();
  })();
  services.changes.subscribe(() => void refresh());
  // Keep "now" moving while the app sits open so Due states roll over
  // without needing a write to trigger a refresh.
  setInterval(() => useDataStore.setState({ now: new Date() }), 60_000);
}
