"use client";

import { useSyncExternalStore } from "react";

/**
 * A ticking clock for live timers. Returns the current time in ms, updated
 * every `intervalMs`, and 0 during server rendering. Using an external store
 * keeps Date.now() out of render, which React's compiler lint forbids.
 */
export function useClock(intervalMs = 30_000): number {
  return useSyncExternalStore(
    (onChange) => {
      const t = setInterval(onChange, intervalMs);
      return () => clearInterval(t);
    },
    () => Math.floor(Date.now() / intervalMs) * intervalMs,
    () => 0,
  );
}
