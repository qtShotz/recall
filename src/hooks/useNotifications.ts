"use client";

import { useEffect, useMemo } from "react";
import { notificationItems } from "@/domain/nudges";
import { ensureStarted, useDataStore } from "./store";

/** Everything the bell shows, most urgent first. */
export function useNotifications() {
  useEffect(ensureStarted, []);
  const people = useDataStore((s) => s.people);
  const reminders = useDataStore((s) => s.reminders);
  const now = useDataStore((s) => s.now);
  const items = useMemo(() => notificationItems(people, reminders, now), [people, reminders, now]);
  return { items, count: items.filter((i) => i.kind !== "reminder").length };
}
