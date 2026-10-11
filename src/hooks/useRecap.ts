"use client";

import { useEffect, useMemo, useState } from "react";
import { DEMO_EVENT, recapCandidates } from "@/domain/recap";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

/**
 * Who you're about to run into. MOCK: the event is a fixed demo calendar
 * entry; "nearby" comes from LocationService (which falls back to the demo
 * campus when geolocation is denied).
 */
export function useRecap() {
  useEffect(ensureStarted, []);
  const people = useDataStore((s) => s.people);
  const settings = useDataStore((s) => s.settings);
  const loaded = useDataStore((s) => s.loaded);
  const [nearby, setNearby] = useState<string[]>([]);

  useEffect(() => {
    if (settings.recapMode !== "when-nearby") return;
    return services.location.watchNearby((places) => setNearby(places.map((p) => p.label)));
  }, [settings.recapMode]);

  const candidates = useMemo(
    () =>
      settings.recapMode === "never"
        ? []
        : recapCandidates(people, DEMO_EVENT, settings.recapMode === "when-nearby" ? nearby : []),
    [people, settings.recapMode, nearby],
  );

  return {
    event: DEMO_EVENT,
    candidates,
    loaded,
    mode: settings.recapMode,
    setMode: (recapMode: typeof settings.recapMode) => services.settings.update({ recapMode }),
  };
}
