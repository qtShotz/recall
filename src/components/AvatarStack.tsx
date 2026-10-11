import { Avatar } from "./Avatar";

/** Overlapping avatars with a "+N" tail, like the timeline and place sheet. */
export function AvatarStack({
  names,
  max = 3,
  size = "md",
}: {
  names: string[];
  max?: number;
  size?: "sm" | "md" | "lg";
}) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  const ring = size === "sm" ? "ring-2" : "ring-[3px]";
  return (
    <span className="flex items-center" role="group" aria-label={`${names.length} ${names.length === 1 ? "person" : "people"}`}>
      {shown.map((n, i) => (
        <Avatar key={n + i} name={n} size={size} labelled className={`${ring} ring-card ${i > 0 ? "-ml-3" : ""}`} />
      ))}
      {extra > 0 && (
        <span
          role="img"
          aria-label={`and ${extra} more`}
          className={`-ml-3 inline-flex items-center justify-center rounded-full bg-background font-heading font-bold text-muted ${ring} ring-card ${
            size === "sm" ? "size-9 text-xs" : size === "lg" ? "size-14 text-base" : "size-11 text-sm"
          }`}
        >
          +{extra}
        </span>
      )}
    </span>
  );
}
