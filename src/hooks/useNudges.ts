"use client";

import { useEffect, useState } from "react";
import type { NudgeSuggestion, Person } from "@/domain/types";
import { ME, services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

interface Result {
  /** The person snapshot these nudges were computed for. */
  key: string | null;
  nudges: NudgeSuggestion[];
}

/** AI-suggested things to say to one person. Recomputed when they change. */
export function useNudges(personId: string | undefined) {
  useEffect(ensureStarted, []);
  const person = useDataStore((s) => s.people.find((p) => p.id === personId));
  const enabled = useDataStore((s) => s.settings.aiIdeasEnabled);
  const [result, setResult] = useState<Result>({ key: null, nudges: [] });

  // Anything about the person that changes should trigger a recompute — but
  // only content changes, not the new object identity every store refresh
  // produces. The key is the serialised person, so the effect depends on it
  // alone and rebuilds the person from it.
  const key = person && enabled ? JSON.stringify(person) : null;

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    void services.ai.suggestNudges(JSON.parse(key) as Person, ME).then((nudges) => {
      if (!cancelled) setResult({ key, nudges });
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const ready = result.key === key;
  return {
    nudges: key && ready ? result.nudges : [],
    loading: key !== null && !ready,
    enabled,
  };
}
