"use client";

import { useEffect } from "react";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

/** General in-app reminders ("Finish your mixer notes"). */
export function useReminders() {
  useEffect(ensureStarted, []);
  const reminders = useDataStore((s) => s.reminders);
  return {
    reminders,
    dismiss: (id: string) => services.notifications.dismissReminder(id),
  };
}
