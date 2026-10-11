"use client";

import { useEffect, useMemo } from "react";
import { addDays } from "@/domain/dates";
import { connectedPeople, sharedInterests } from "@/domain/profile";
import type { LifeEvent, Patch, Person } from "@/domain/types";
import { ME, services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function usePerson(id: string | undefined) {
  useEffect(ensureStarted, []);
  const loaded = useDataStore((s) => s.loaded);
  const now = useDataStore((s) => s.now);
  const people = useDataStore((s) => s.people);
  const person = useMemo(() => people.find((p) => p.id === id), [people, id]);
  const introducedBy = useMemo(
    () => (person?.introducedById ? people.find((p) => p.id === person.introducedById) : undefined),
    [people, person],
  );
  const connected = useMemo(() => (person ? connectedPeople(person, people) : []), [person, people]);
  const shared = useMemo(() => (person ? sharedInterests(person, ME) : []), [person]);

  const requireId = (what: string) => {
    if (!id) throw new Error(`usePerson.${what} called without an id`);
    return id;
  };

  return {
    person,
    introducedBy,
    connected,
    shared,
    loaded,
    now,
    update: (patch: Patch<Person>) => services.people.update(requireId("update"), patch),
    remove: () => services.people.delete(requireId("remove")),
    markReachedOut: () => services.notifications.markDone(requireId("markReachedOut")),
    /** Appends a dated paragraph to the private notes. */
    addNote: (text: string) => {
      const pid = requireId("addNote");
      const existing = person?.notes.trim() ?? "";
      const notes = existing ? `${existing}\n\n${text.trim()}` : text.trim();
      return services.people.update(pid, { notes });
    },
    addOpenLoop: (text: string) => {
      const pid = requireId("addOpenLoop");
      const loop = { id: `ol_${Date.now().toString(36)}`, text: text.trim(), createdAt: new Date().toISOString() };
      return services.people.update(pid, { openLoops: [...(person?.openLoops ?? []), loop] });
    },
    closeOpenLoop: (loopId: string) => {
      const pid = requireId("closeOpenLoop");
      const doneAt = new Date().toISOString();
      return services.people.update(pid, {
        openLoops: (person?.openLoops ?? []).map((l) => (l.id === loopId ? { ...l, doneAt } : l)),
      });
    },
    addLifeEvent: (text: string, date: string) => {
      const pid = requireId("addLifeEvent");
      const event: LifeEvent = { id: `le_${Date.now().toString(36)}`, text: text.trim(), date };
      return services.people.update(pid, { lifeEvents: [...(person?.lifeEvents ?? []), event] });
    },
    /** Changes the cadence and schedules the next reach-out from today. */
    setCadence: (cadenceDays: number) =>
      services.people.update(requireId("setCadence"), {
        cadenceDays,
        nextReachOutAt: addDays(new Date(), cadenceDays).toISOString(),
      }),
  };
}
