export function Chip({
  label,
  active = false,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
        active
          ? "border-brand bg-brand text-white shadow-[0_6px_14px_-8px_rgba(11,122,107,0.7)]"
          : "border-line bg-card text-ink hover:border-muted"
      }`}
    >
      {label}
    </button>
  );
}
