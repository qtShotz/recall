"use client";

import { useEffect } from "react";
import type { Settings } from "@/domain/types";
import { services } from "@/services";
import { ensureStarted, useDataStore } from "./store";

export function useSettings() {
  useEffect(ensureStarted, []);
  const settings = useDataStore((s) => s.settings);
  const loaded = useDataStore((s) => s.loaded);
  return {
    settings,
    loaded,
    update: (patch: Partial<Settings>) => services.settings.update(patch),
  };
}
