"use client";

import { useEffect } from "react";
import { services } from "@/services";

/** Mounted once in the layout; registers the offline shell in production. */
export function PwaRegister() {
  useEffect(() => {
    void services.pwa.register();
  }, []);
  return null;
}
