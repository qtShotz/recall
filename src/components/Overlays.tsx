"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { isPublicRoute } from "@/config";
import { LockScreen } from "./LockScreen";
import { LoginScreen } from "./LoginScreen";
import { Splash } from "./Splash";
import { Welcome } from "./Welcome";

/**
 * Whole-frame overlays, bottom to top: the (mock) sign-in, the intro cards,
 * the (mock) lock screen and the cold-open splash. On launch that plays as
 * splash → intro → sign-in → (lock) → app. All stay off the other person's
 * public page, which is their device, not ours.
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
      <LoginScreen />
      <Welcome />
      <LockScreen />
      <Splash />
    </>
  );
}
