"use client";

import { useEffect } from "react";
import { simulatedReplies } from "@/domain/demo";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

/** Demo-menu actions, the first-run welcome and the (mock) face lock. */
export function useDemo() {
  useEffect(ensureStarted, []);
  const locked = useDataStore((s) => s.locked);
  const welcomeOpen = useDataStore((s) => s.welcomeOpen);
  const showMockBadges = useDataStore((s) => s.settings.showMockBadges);
  const loaded = useDataStore((s) => s.loaded);

  return {
    loaded,
    locked,
    welcomeOpen,
    showMockBadges,
    /** Available when the backend supports demo data (local mode). */
    available: services.demo !== undefined,
    unlock: () => useDataStore.setState({ locked: false }),
    replayWelcome: () => useDataStore.setState({ welcomeOpen: true }),
    finishWelcome: async () => {
      useDataStore.setState({ welcomeOpen: false });
      await services.settings.update({ welcomeSeenAt: new Date().toISOString() });
    },
    setShowMockBadges: (showMockBadges: boolean) => services.settings.update({ showMockBadges }),
    resetDemoData: async () => services.demo?.reset(),
    loadEmptyAccount: async () => services.demo?.clear(),
    /** MOCK: every pending side says yes. Returns how many intros changed. */
    simulateIntroReplies: async () => {
      const patches = simulatedReplies(await services.intros.list());
      for (const { id, patch } of patches) await services.intros.update(id, patch);
      return patches.length;
    },
    /** Make sure the Heads-up card and /recap have something to show. */
    prepareHeadsUp: async () => {
      const settings = await services.settings.get();
      if (settings.recapMode === "never") await services.settings.update({ recapMode: "before-events" });
    },
    deleteEverything: async () => services.demo?.clear(),
    exportData: () => services.backup.download(),
  };
}
