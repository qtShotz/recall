"use client";

import { useEffect } from "react";
import type { Patch, Person } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function usePerson(id: string | undefined) {
  useEffect(ensureStarted, []);
  const loaded = useDataStore((s) => s.loaded);
  const person = useDataStore((s) => s.people.find((p) => p.id === id));
  const introducedBy = useDataStore((s) =>
    person?.introducedById ? s.people.find((p) => p.id === person.introducedById) : undefined,
  );

  return {
    person,
    introducedBy,
    loaded,
    update: (patch: Patch<Person>) => {
      if (!id) throw new Error("usePerson.update called without an id");
      return services.people.update(id, patch);
    },
    markReachedOut: () => {
      if (!id) throw new Error("usePerson.markReachedOut called without an id");
      return services.notifications.markDone(id);
    },
  };
}
