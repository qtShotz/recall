import Link from "next/link";
import { ChevronRight, X } from "lucide-react";
import { AvatarStack } from "@/components/AvatarStack";
import type { PlacePin } from "@/domain/places";

/** The panel that slides up over the map when a pin is selected. */
export function PlaceSheet({ pin, onClose }: { pin: PlacePin; onClose: () => void }) {
  const n = pin.people.length;
  return (
    <section
      aria-label={pin.label}
      className="absolute inset-x-0 bottom-0 z-[1050] rounded-t-[28px] bg-card px-5 pb-5 pt-3 shadow-[0_-10px_40px_-10px_rgba(17,24,39,0.3)]"
    >
      <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-2xl leading-tight">{pin.label}</h2>
          <p className="text-base text-muted">
            {n} {n === 1 ? "person" : "people"} · {pin.visits} {pin.visits === 1 ? "visit" : "visits"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 flex size-11 items-center justify-center rounded-full text-muted hover:bg-background hover:text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <ul className="flex items-center" aria-label="People met here">
          {pin.people.slice(0, 3).map((p) => (
            <li key={p.id} className="-ml-3 first:ml-0">
              <Link href={`/people/${p.id}`} aria-label={p.name} className="block rounded-full">
                <AvatarStack names={[p.name]} size="lg" />
              </Link>
            </li>
          ))}
          {n > 3 && (
            <li className="-ml-3">
              <AvatarStack names={pin.people.slice(3).map((p) => p.name)} max={0} size="lg" />
            </li>
          )}
        </ul>
        <Link
          href={`/timeline?place=${encodeURIComponent(pin.label)}`}
          className="inline-flex min-h-11 items-center gap-1 text-base font-bold text-brand"
        >
          See on timeline
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
