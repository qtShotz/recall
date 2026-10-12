"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { APP_NAME } from "@/config";

/** Route-level error boundary: a calm card with a retry, never a white screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center" role="alert">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-amber-tint text-amber-text">
        <TriangleAlert aria-hidden className="size-8" />
      </span>
      <div>
        <h1 className="text-2xl">Something went wrong</h1>
        <p className="mt-1 text-sm text-muted">
          {APP_NAME} hit an error on this screen. Your notes are safe on this device.
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-card ring-1 ring-line/70 shadow-card px-5 text-sm font-medium"
        >
          Back to People
        </Link>
      </div>
    </main>
  );
}
