"use client";

import { ScanFace } from "lucide-react";
import { APP_NAME } from "@/config";
import { useDemo } from "@/hooks/useDemo";
import { MockBadge } from "./MockBadge";

/**
 * MOCK: shown on open when Face lock is on. There is no biometric check;
 * the Unlock button stands in for Face ID.
 */
export function LockScreen() {
  const { locked, signedIn, unlock } = useDemo();
  if (!locked || !signedIn) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-title"
      className="absolute inset-0 z-[1300] flex flex-col items-center justify-center gap-6 bg-ink px-8 text-center text-white"
    >
      <span className="flex size-20 items-center justify-center rounded-full bg-white/10 text-[#5ED1BE]">
        <ScanFace aria-hidden className="size-10" />
      </span>
      <div>
        <h1 id="lock-title" className="text-[28px] text-white">
          {APP_NAME} is locked
        </h1>
        <p className="mt-2 text-base text-[#A9B2C3]">
          Face ID would unlock it here. <MockBadge what="Face ID" />
        </p>
      </div>
      <button
        type="button"
        onClick={unlock}
        autoFocus
        className="inline-flex min-h-13 w-full max-w-xs items-center justify-center rounded-full bg-white text-base font-bold text-ink"
      >
        Unlock
      </button>
    </div>
  );
}
