"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, PartyPopper } from "lucide-react";
import { useEffect, useState } from "react";
import { CaptureForm, type CaptureValues } from "@/components/capture/CaptureForm";
import { toast } from "@/components/Toast";
import { addDays } from "@/domain/dates";
import type { MixerQueueItem } from "@/domain/types";
import { useMixer, usePeople, useSettings } from "@/hooks";
import { services } from "@/services";

/**
 * Walks the mixer queue one person at a time. Each gets the event's place
 * and start time; the "one thing" becomes the first private note.
 */
export default function MixerReviewPage() {
  const router = useRouter();
  const m = useMixer();
  const { people, now } = usePeople();
  const { settings } = useSettings();
  /** The form draft, tagged with the queue item it was built for. */
  const [draft, setDraft] = useState<{ forId: string; values: CaptureValues } | null>(null);
  const [saved, setSaved] = useState(0);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const session = m.session;
  const remaining = session?.queue.filter((q) => !skipped.includes(q.id)) ?? [];
  const current: MixerQueueItem | null = remaining[0] ?? null;
  const total = (session?.queue.length ?? 0) + saved;

  // Build the form for the current item once; the AI parse is async so the
  // state update happens in its callback, never synchronously in the effect.
  const currentId = current?.id;
  useEffect(() => {
    if (!session || !current || draft?.forId === current.id) return;
    let cancelled = false;
    void services.ai.parseNote(current.transcript).then((parsed) => {
      if (cancelled) return;
      setDraft({
        forId: current.id,
        values: {
          name: current.name ?? parsed.name ?? "",
          metAt: session.startedAt,
          place: session.place,
          placeAuto: false, // came from the event, not the location service
          howMet: session.title,
          interests: parsed.interests,
          cadenceDays: settings.defaultCadenceDays,
          notes: current.fact,
        },
      });
    });
    return () => {
      cancelled = true;
    };
    // `current` is derived from session + skipped; currentId captures its identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, session?.id]);

  const values = draft && current && draft.forId === current.id ? draft.values : null;
  const setValues = (fn: (v: CaptureValues | null) => CaptureValues | null) =>
    setDraft((d) => {
      if (!d) return d;
      const next = fn(d.values);
      return next ? { ...d, values: next } : d;
    });

  if (!session) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl">No mixer running</h1>
        <Link href="/mixer" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white">
          Start one
        </Link>
      </main>
    );
  }

  const save = async () => {
    if (!current || !values || !values.name.trim()) return;
    setSaving(true);
    await services.people.create({
      name: values.name.trim(),
      metAt: values.metAt,
      place: values.place,
      howMet: values.howMet.trim() || session.title,
      introducedById: values.introducedById,
      interests: values.interests,
      notes: values.notes.trim(),
      source: "me",
      closeness: "new",
      cadenceDays: values.cadenceDays,
      nextReachOutAt: addDays(new Date(), values.cadenceDays).toISOString(),
    });
    await m.markSaved(current.id);
    toast(`Saved ${values.name.trim().split(" ")[0]}`);
    setSaved((n) => n + 1);
    setSaving(false);
  };

  // Skipped people stay in the queue, so only end the session when it's empty.
  const finish = async () => {
    if (session.queue.length === 0) await m.end();
    router.push("/");
  };

  if (!current) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-tint text-brand-dark">
          <PartyPopper aria-hidden className="size-8" />
        </span>
        <div>
          <h1 className="text-2xl">
            {saved === 0 ? "Nothing to review" : `Saved ${saved} ${saved === 1 ? "person" : "people"}`}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {skipped.length > 0 ? `${skipped.length} skipped and still in the queue.` : `From ${session.title} at ${session.place.label}.`}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <button type="button" onClick={finish} className="inline-flex min-h-12 items-center justify-center rounded-full bg-ink text-base font-medium text-white">
            Done
          </button>
          {skipped.length > 0 && (
            <Link href="/mixer" className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-card text-base font-medium">
              Back to mixer
            </Link>
          )}
        </div>
      </main>
    );
  }

  const step = saved + skipped.length + 1;

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-6 pt-4">
      <header className="flex items-center justify-between">
        <Link href="/mixer" aria-label="Back to mixer" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ArrowLeft aria-hidden className="size-6" />
        </Link>
        <h1 className="text-2xl">Review</h1>
        <span className="min-w-11 text-right text-base font-bold text-muted">{step} of {total}</span>
      </header>

      <div className="rounded-card bg-brand-tint px-4 py-3 text-base text-brand-dark">
        You said: <strong>&ldquo;{current.transcript}&rdquo;</strong>
      </div>

      {values && (
        <CaptureForm
          values={values}
          onChange={(patch) => setValues((v) => (v ? { ...v, ...patch } : v))}
          people={people}
          now={now}
          onUseLocation={() => undefined}
          locating={false}
          autoFilled
        />
      )}

      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={save}
          disabled={!values?.name.trim() || saving}
          className="inline-flex min-h-14 flex-[1.6] items-center justify-center rounded-full bg-ink text-lg font-bold text-white disabled:opacity-40"
        >
          {values?.name.trim() ? `Save ${values.name.trim().split(" ")[0]}` : "Save"}
          {remaining.length > 1 ? " & next" : ""}
        </button>
        <button
          type="button"
          onClick={() => setSkipped((s) => [...s, current.id])}
          className="inline-flex min-h-14 flex-1 items-center justify-center rounded-full border border-line bg-card text-lg font-bold"
        >
          Skip
        </button>
      </div>
    </main>
  );
}
