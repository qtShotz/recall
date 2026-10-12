"use client";

import { NotebookPen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { APP_NAME, APP_TAGLINE } from "@/config";

/** How long the frame keeps [data-opening] so the reveal cascade can finish. */
const OPENING_MS = 2600;

/**
 * The cold-open animation: shown once per page load (so once per app
 * launch), never on in-app navigation. The sweep's animationend removes
 * the overlay; the frame attribute drives the `.reveal` cascade in
 * globals.css. Reduced motion zeroes the durations and delays, so this is
 * over before it paints.
 */
/** Once per page load: coming back from the public page must not replay it. */
let played = false;

export function Splash() {
  // Snapshot at mount: a later mount (back from the public page) skips everything.
  const skip = useRef(played);
  const [done, setDone] = useState(() => skip.current);

  useEffect(() => {
    if (skip.current) return;
    played = true;
    const frame = document.querySelector("[data-phone-frame]");
    frame?.setAttribute("data-opening", "");
    const t = setTimeout(() => frame?.removeAttribute("data-opening"), OPENING_MS);
    return () => {
      clearTimeout(t);
      frame?.removeAttribute("data-opening");
    };
  }, []);

  if (done) return null;

  return (
    <div
      aria-hidden
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setDone(true);
      }}
      className="splash absolute inset-0 z-[1400] flex flex-col items-center justify-center gap-4 bg-brand text-white"
    >
      <span className="splash-icon flex size-[92px] items-center justify-center rounded-[26px] bg-white text-brand">
        <NotebookPen aria-hidden className="size-11" strokeWidth={2} />
      </span>
      <span className="splash-wordmark font-heading text-[28px] font-bold tracking-tight">{APP_NAME}</span>
      <span className="splash-tagline text-sm text-brand-tint">{APP_TAGLINE}</span>
    </div>
  );
}
