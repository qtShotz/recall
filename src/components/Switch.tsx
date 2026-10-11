"use client";

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Accessible name; the visible label lives next to the switch. */
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-11 w-[72px] shrink-0 rounded-full transition-colors ${
        checked ? "bg-brand" : "bg-[#C9CED8]"
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-1.5 size-8 rounded-full bg-white shadow transition-[left] ${
          checked ? "left-[34px]" : "left-1.5"
        }`}
      />
    </button>
  );
}
