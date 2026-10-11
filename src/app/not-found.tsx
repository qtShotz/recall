import Link from "next/link";
import { MapPinOff } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-tint text-brand-dark">
        <MapPinOff aria-hidden className="size-8" />
      </span>
      <div>
        <h1 className="text-2xl">That page doesn&apos;t exist</h1>
        <p className="mt-1 text-sm text-muted">The link may be old, or the person may have been deleted.</p>
      </div>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white"
      >
        Back to People
      </Link>
    </main>
  );
}
