"use client";

import { useEffect, useState } from "react";
import type { NudgeSuggestion } from "@/domain/types";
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

  // Anything about the person that changes should trigger a recompute.
  const key = person && enabled ? JSON.stringify(person) : null;

  useEffect(() => {
    if (!person || !key) return;
    let cancelled = false;
    void services.ai.suggestNudges(person, ME).then((nudges) => {
      if (!cancelled) setResult({ key, nudges });
    });
    return () => {
      cancelled = true;
    };
  }, [person, key]);

  const ready = result.key === key;
  return {
    nudges: key && ready ? result.nudges : [],
    loading: key !== null && !ready,
    enabled,
  };
}
