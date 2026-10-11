"use client";

import { useState } from "react";

/**
 * A toggle that flips the moment it is tapped (optimistic) and settles on
 * whatever `checked` becomes once the save lands. If the save never
 * changes `checked` (it failed), the knob snaps back when the next render
 * sees the same base value.
 */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Accessible name; the visible label lives next to the switch. */
  label: string;
  disabled?: boolean;
}) {
  // Derived-from-props pattern: the guess only applies while `checked` still
  // equals the value it was made against.
  const [guess, setGuess] = useState<{ base: boolean; value: boolean } | null>(null);
  const shown = guess && guess.base === checked ? guess.value : checked;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={shown}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        setGuess({ base: checked, value: !shown });
        onChange(!shown);
      }}
      className={`relative h-11 w-[72px] shrink-0 rounded-full transition-colors disabled:opacity-40 ${
        shown ? "bg-brand" : "bg-[#C9CED8]"
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-1.5 size-8 rounded-full bg-white shadow transition-[left] ${
          shown ? "left-[34px]" : "left-1.5"
        }`}
      />
    </button>
  );
}
