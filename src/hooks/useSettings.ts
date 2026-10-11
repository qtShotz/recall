"use client";

import { useEffect } from "react";
import { applyCadenceRules } from "@/domain/nudges";
import type { Settings } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function useSettings() {
  useEffect(ensureStarted, []);
  const settings = useDataStore((s) => s.settings);
  const loaded = useDataStore((s) => s.loaded);
  return {
    settings,
    loaded,
    update: (patch: Partial<Settings>) => services.settings.update(patch),
    /**
     * Saves the settings and re-derives everyone's cadence and next
     * reach-out from the new closeness rules. Returns how many changed.
     */
    updateAndReschedule: async (patch: Partial<Settings>) => {
      const next = await services.settings.update(patch);
      const people = await services.people.list();
      const updates = applyCadenceRules(people, next);
      for (const u of updates) await services.people.update(u.id, u.patch);
      return updates.length;
    },
  };
}
