"use client";

import { useEffect } from "react";
import { parseUtterance, tonightAt9pm } from "@/domain/mixer";
import type { MixerQueueItem, MixerSession, Place } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

const newId = () => `q_${Math.random().toString(36).slice(2, 9)}`;

export function useMixer() {
  useEffect(ensureStarted, []);
  const session = useDataStore((s) => s.mixer);
  const loaded = useDataStore((s) => s.loaded);
  const now = useDataStore((s) => s.now);

  const save = (next: MixerSession) => services.mixer.save(next);
  const current = () => {
    if (!session) throw new Error("No mixer session");
    return session;
  };

  return {
    session,
    loaded,
    now,

    /** Starts a session and schedules the 9 PM "finish your notes" reminder. */
    start: async (title: string, place: Place) => {
      const startedAt = new Date().toISOString();
      const created = await save({
        id: `m_${Date.now().toString(36)}`,
        title,
        place,
        startedAt,
        queue: [],
        savedCount: 0,
      });
      // MOCK: in-app reminder only; a real app would schedule a push.
      await services.notifications.remind(
        "Finish your mixer notes",
        tonightAt9pm(new Date()),
        "/mixer/review",
      );
      return created;
    },

    rename: (title: string) => save({ ...current(), title }),

    /** Adds one utterance ("Dana, drums in band") to the queue. */
    capture: (transcript: string) => {
      const s = current();
      const { name, fact } = parseUtterance(transcript);
      const item: MixerQueueItem = {
        id: newId(),
        name,
        fact: fact || transcript.trim(),
        transcript,
        createdAt: new Date().toISOString(),
      };
      return save({ ...s, queue: [...s.queue, item] });
    },

    updateItem: (id: string, patch: Partial<Pick<MixerQueueItem, "name" | "fact">>) => {
      const s = current();
      return save({
        ...s,
        queue: s.queue.map((q) =>
          q.id === id ? { ...q, ...patch, name: patch.name?.trim() || undefined } : q,
        ),
      });
    },

    removeItem: (id: string) => {
      const s = current();
      return save({ ...s, queue: s.queue.filter((q) => q.id !== id) });
    },

    /** Called by review after a queue item becomes a saved person. */
    markSaved: (id: string) => {
      const s = current();
      return save({
        ...s,
        queue: s.queue.filter((q) => q.id !== id),
        savedCount: s.savedCount + 1,
      });
    },

    /** Ends the session and drops its "finish your notes" reminder. */
    end: async () => {
      await services.mixer.clear();
      await services.notifications.dismissWhere((r) => r.href === "/mixer/review");
    },
  };
}
