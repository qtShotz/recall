"use client";

import { create } from "zustand";
import type { Gathering, Intro, Person, Settings } from "@/domain/types";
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
  refresh: () => Promise<void>;
}

export const useDataStore = create<DataState>((set) => ({
  loaded: false,
  now: new Date(0),
  people: [],
  intros: [],
  gatherings: [],
  settings: DEFAULT_SETTINGS,
  refresh: async () => {
    const [people, intros, gatherings, settings] = await Promise.all([
      services.people.list(),
      services.intros.list(),
      services.gatherings.list(),
      services.settings.get(),
    ]);
    set({ loaded: true, now: new Date(), people, intros, gatherings, settings });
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
    await refresh();
  })();
  services.changes.subscribe(() => void refresh());
}
