"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { isPublicRoute } from "@/config";
import { LockScreen } from "./LockScreen";
import { Splash } from "./Splash";
import { Welcome } from "./Welcome";

/**
 * Whole-frame overlays: the cold-open splash, the welcome cards and the
 * (mock) lock screen. All stay off the other person's public page, which is
 * their device, not ours.
 * usePathname needs a Suspense boundary for prerendering.
 */
export function Overlays() {
  return (
    <Suspense fallback={null}>
      <OwnerOverlays />
    </Suspense>
  );
}

function OwnerOverlays() {
  const pathname = usePathname();
  if (isPublicRoute(pathname)) return null;
  return (
    <>
      <Welcome />
      <LockScreen />
      <Splash />
    </>
  );
}
