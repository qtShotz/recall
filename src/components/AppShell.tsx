"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { FULL_SCREEN_ROUTES } from "@/config";
import { TabBar } from "./TabBar";

/** Scrollable content area plus the tab bar, hidden on full-screen flows. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const fullScreen = FULL_SCREEN_ROUTES.some((r) => pathname.startsWith(r));

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      {!fullScreen && <TabBar />}
    </>
  );
}
