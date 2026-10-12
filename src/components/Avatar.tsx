const PALETTE = [
  "bg-avatar-1 text-avatar-1-text",
  "bg-avatar-2 text-avatar-2-text",
  "bg-avatar-3 text-avatar-3-text",
  "bg-avatar-4 text-avatar-4-text",
  "bg-avatar-5 text-avatar-5-text",
];

const SIZES = {
  sm: "size-9 text-sm",
  md: "size-11 text-base",
  lg: "size-14 text-xl",
  xl: "size-[72px] text-[26px]",
};

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Deterministic pastel per name so the same person always gets the same color. */
export function paletteIndex(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % PALETTE.length;
}

/**
 * Initials in a pastel circle. Decorative by default (the name is usually
 * right next to it); pass `labelled` when the avatar stands alone, e.g. in
 * an AvatarStack, so screen readers get the name.
 */
export function Avatar({
  name,
  size = "md",
  labelled = false,
  className = "",
}: {
  name: string;
  size?: keyof typeof SIZES;
  labelled?: boolean;
  className?: string;
}) {
  return (
    <span
      {...(labelled ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
      className={`avatar inline-flex shrink-0 items-center justify-center rounded-full font-heading font-bold ${PALETTE[paletteIndex(name)]} ${SIZES[size]} ${className}`}
    >
      {initials(name)}
    </span>
  );
}
