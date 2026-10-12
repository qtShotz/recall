"use client";

import { useEffect } from "react";
import { simulatedReplies } from "@/domain/demo";
import { services, type SignInMethod } from "@/services";
import { ensureStarted, useDataStore } from "./store";

/** Demo-menu actions, the first-run welcome and the (mock) face lock. */
export function useDemo() {
  useEffect(ensureStarted, []);
  const locked = useDataStore((s) => s.locked);
  const welcomeOpen = useDataStore((s) => s.welcomeOpen);
  const showMockBadges = useDataStore((s) => s.settings.showMockBadges);
  const launchFlow = useDataStore((s) => s.settings.launchFlow);
  const signedIn = useDataStore((s) => s.signedIn);
  const loaded = useDataStore((s) => s.loaded);

  return {
    loaded,
    locked,
    welcomeOpen,
    showMockBadges,
    launchFlow,
    signedIn,
    /** Available when the backend supports demo data (local mode). */
    available: services.demo !== undefined,
    unlock: () => useDataStore.setState({ locked: false }),
    /** Intro cards, then the sign-in, as on a fresh launch. */
    replayLaunch: () => useDataStore.setState({ welcomeOpen: true, signedIn: false }),
    finishWelcome: () => useDataStore.setState({ welcomeOpen: false }),
    /** MOCK: any email and password are accepted; see services/auth.ts. */
    signIn: async (method: SignInMethod) => {
      await services.auth.signIn(method);
      useDataStore.setState({ signedIn: true });
    },
    signOut: async () => {
      await services.auth.signOut();
      const { faceLock } = await services.settings.get();
      // Next sign-in is a fresh open: the lock (if on) asks again.
      useDataStore.setState({ signedIn: false, welcomeOpen: true, locked: faceLock });
    },
    setLaunchFlow: (launchFlow: boolean) => services.settings.update({ launchFlow }),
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
