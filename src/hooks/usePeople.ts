"use client";

import { useEffect, useMemo } from "react";
import { isDue, sortByDue } from "@/domain/dates";
import type { NewPerson, Patch, Person } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function usePeople() {
  useEffect(ensureStarted, []);
  const people = useDataStore((s) => s.people);
  const loaded = useDataStore((s) => s.loaded);
  const now = useDataStore((s) => s.now);

  const due = useMemo(() => sortByDue(people.filter((p) => isDue(p, now))), [people, now]);

  return {
    people,
    loaded,
    /** Client-side "now"; pass to date helpers instead of calling new Date(). */
    now,
    due,
    create: (input: NewPerson) => services.people.create(input),
    update: (id: string, patch: Patch<Person>) => services.people.update(id, patch),
    remove: (id: string) => services.people.delete(id),
    search: services.people.search,
    reset: () => services.demo?.reset(),
  };
}
