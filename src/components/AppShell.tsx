import { Suspense, type ReactNode } from "react";
import { TabBar } from "./TabBar";

/**
 * Scrollable content area plus the tab bar. TabBar reads the pathname (to
 * hide itself on full-screen flows), so it sits in its own Suspense boundary
 * and never blocks prerendering of dynamic routes.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>
    </>
  );
}
