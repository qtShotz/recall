"use client";

import { FlaskConical } from "lucide-react";
import { useDemo } from "@/hooks/useDemo";

/**
 * A small "MOCK" pill next to anything simulated for the demo. Renders
 * nothing unless "Show MOCK badges" is on in the demo menu, so screens can
 * drop it in unconditionally.
 */
export function MockBadge({
  what,
  compact = false,
  className = "",
}: {
  what: string;
  /** Icon only, for tight rows (the word is still read out). */
  compact?: boolean;
  className?: string;
}) {
  const { showMockBadges } = useDemo();
  if (!showMockBadges) return null;
  return (
    <span
      title={`Simulated for the demo: ${what}`}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-tint align-middle text-[10px] font-bold uppercase tracking-wider text-amber-text ${
        compact ? "size-5 justify-center" : "px-2 py-0.5"
      } ${className}`}
    >
      <FlaskConical aria-hidden className="size-3" />
      {!compact && "Mock"}
      <span className="sr-only">Mock: simulated for the demo, {what}</span>
    </span>
  );
}
