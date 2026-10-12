"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select, [tabindex]:not([tabindex="-1"])';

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
  const panel = useRef<HTMLDivElement>(null);

  // Keyboard: Escape closes, Tab cycles inside the sheet, focus moves in on
  // open and back to the opener on close.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const el = panel.current;
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (el && !el.contains(document.activeElement)) {
      // Skip the close button so the first real control gets focus.
      (focusables().find((f) => f.getAttribute("aria-label") !== "Close") ?? el).focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !el) return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    // z above Leaflet's panes (400) and controls (1000) so sheets work on the map too.
    <div className="absolute inset-0 z-[1100] flex flex-col justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="sheet-scrim absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="sheet-panel relative max-h-[85%] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-3 shadow-float focus:outline-none"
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
  "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card px-5 text-base font-medium text-ink";
