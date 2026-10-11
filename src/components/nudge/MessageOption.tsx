"use client";

import { useRef } from "react";

/**
 * One suggested message. Tap the card to select it; tap the text to edit it
 * in place. A selected card gets the teal outline from the design.
 */
export function MessageOption({
  label,
  text,
  selected,
  onSelect,
  onChange,
}: {
  label: string;
  text: string;
  selected: boolean;
  onSelect: () => void;
  onChange: (text: string) => void;
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  return (
    <div
      className={`rounded-card border-2 bg-card px-4 pb-2.5 pt-3 transition-colors ${
        selected ? "border-brand" : "border-line"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`-mb-2 -mt-3 block min-h-11 w-full text-left text-xs font-bold uppercase tracking-wider ${
          selected ? "text-brand" : "text-muted"
        }`}
      >
        {label}
      </button>
      <textarea
        ref={area}
        value={text}
        onFocus={onSelect}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        aria-label={`${label} message`}
        className="w-full resize-none bg-transparent text-base leading-snug text-ink field-sizing-content focus-visible:outline-none"
      />
    </div>
  );
}
