"use client";

import { useEffect, useState } from "react";
import type { Intro, IntroStatus, NewIntro } from "@/domain/types";
import { services, type IntroCandidate } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function useIntros() {
  useEffect(ensureStarted, []);
  const intros = useDataStore((s) => s.intros);
  const people = useDataStore((s) => s.people);
  const loaded = useDataStore((s) => s.loaded);
  const [candidates, setCandidates] = useState<IntroCandidate[]>([]);

  // Suggest pairs that aren't already an intro.
  useEffect(() => {
    let cancelled = false;
    void services.ai.suggestIntro(people).then((all) => {
      if (cancelled) return;
      const exists = (a: string, b: string) =>
        intros.some(
          (i) =>
            (i.personAId === a && i.personBId === b) || (i.personAId === b && i.personBId === a),
        );
      setCandidates(all.filter((c) => !exists(c.personAId, c.personBId)));
    });
    return () => {
      cancelled = true;
    };
  }, [people, intros]);

  const person = (id: string) => people.find((p) => p.id === id);

  return {
    intros,
    candidates,
    loaded,
    person,
    propose: (candidate: IntroCandidate) =>
      services.intros.create({ ...candidate, statusA: "pending", statusB: "pending" } as NewIntro),
    respond: (id: string, side: "A" | "B", status: IntroStatus) =>
      services.intros.update(id, side === "A" ? { statusA: status } : { statusB: status }),
    remove: (id: string) => services.intros.delete(id),
    statusOf: (intro: Intro) =>
      intro.statusA === "yes" && intro.statusB === "yes"
        ? "connected"
        : intro.statusA === "no" || intro.statusB === "no"
          ? "declined"
          : "pending",
  };
}
