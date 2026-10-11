"use client";

import { useEffect, useState } from "react";
import { upcomingLifeEvent } from "@/domain/nudges";
import type { LifeEvent, NudgeSuggestion } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

/**
 * If the person has a life event coming up, the "give-first" options for
 * it. Same keyed-result pattern as useNudges: no setState in the effect body.
 */
export function useGiveFirst(personId: string | undefined) {
  useEffect(ensureStarted, []);
  const person = useDataStore((s) => s.people.find((p) => p.id === personId));
  const now = useDataStore((s) => s.now);
  const event: LifeEvent | undefined = person ? upcomingLifeEvent(person, now) : undefined;
  const key = person && event ? `${person.id}:${event.id}:${person.name}` : null;
  const [result, setResult] = useState<{ key: string | null; options: NudgeSuggestion[] }>({
    key: null,
    options: [],
  });

  useEffect(() => {
    if (!person || !event || !key) return;
    let cancelled = false;
    void services.ai.suggestGiveFirst(person, event).then((options) => {
      if (!cancelled) setResult({ key, options });
    });
    return () => {
      cancelled = true;
    };
  }, [person, event, key]);

  return { event, options: key && result.key === key ? result.options : [] };
}
