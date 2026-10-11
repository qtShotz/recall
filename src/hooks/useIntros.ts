"use client";

import { useEffect, useMemo } from "react";
import {
  buildGraph,
  connectionStats,
  introBetween,
  isConnected,
  isDeclined,
  pairKey,
  suggestedPairs,
} from "@/domain/graph";
import type { IntroStatus, NewIntro } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function useIntros() {
  useEffect(ensureStarted, []);
  const intros = useDataStore((s) => s.intros);
  const people = useDataStore((s) => s.people);
  const dismissed = useDataStore((s) => s.settings.dismissedIntroPairs);
  const loaded = useDataStore((s) => s.loaded);

  const suggestions = useMemo(
    () => suggestedPairs(people, intros, dismissed),
    [people, intros, dismissed],
  );
  const graph = useMemo(() => buildGraph(people, intros, suggestions), [people, intros, suggestions]);

  return {
    intros,
    people,
    suggestions,
    graph,
    stats: connectionStats(intros),
    loaded,
    person: (id: string) => people.find((p) => p.id === id),
    between: (a: string, b: string) => introBetween(intros, a, b),
    /** Creates the double-opt-in request: both sides start pending. */
    propose: (input: Omit<NewIntro, "statusA" | "statusB">) =>
      services.intros.create({ ...input, statusA: "pending", statusB: "pending" }),
    /** MOCK: in the demo, replies are simulated from the intro screen. */
    respond: (id: string, side: "A" | "B", status: IntroStatus) =>
      services.intros.update(id, side === "A" ? { statusA: status } : { statusB: status }),
    remove: (id: string) => services.intros.delete(id),
    /** "Not now": hide this suggested pair. */
    dismiss: (a: string, b: string) =>
      services.settings.update({
        dismissedIntroPairs: Array.from(new Set([...dismissed, pairKey(a, b)])),
      }),
    isConnected,
    isDeclined,
  };
}
