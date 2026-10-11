"use client";

import { X } from "lucide-react";
import { useEffect, useId, type ReactNode } from "react";

/**
 * A sheet that slides up inside the phone frame (the frame is
 * `position: relative`, so `absolute inset-0` stays within it).
 */
export function BottomSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    // z above Leaflet's panes (400) and controls (1000) so sheets work on the map too.
    <div className="absolute inset-0 z-[1100] flex flex-col justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[85%] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-3 shadow-[0_-10px_40px_-10px_rgba(17,24,39,0.3)]"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden />
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-background hover:text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-line bg-background px-4 py-3 text-base text-ink placeholder:text-muted";
export const primaryButton =
  "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-base font-medium text-white disabled:opacity-40";
/** Same pill, red. Tailwind keeps whichever `bg-*` comes last in the stylesheet, so this replaces rather than appends. */
export const dangerButton = primaryButton.replace("bg-ink", "bg-[#B42318]");
export const secondaryButton =
  "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-line bg-card px-5 text-base font-medium text-ink";
