"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/MicButton";
import { CaptureForm, type CaptureValues } from "@/components/capture/CaptureForm";
import { toast } from "@/components/Toast";
import { addDays } from "@/domain/dates";
import type { Person, Settings } from "@/domain/types";
import { usePeople, useSettings } from "@/hooks";
import { services } from "@/services";

const EXAMPLE =
  "Jake Moreno, met at the robotics mixer. Priya introduced us. Into boba, podcasts and tennis. Wants to start a campus startups podcast.";

/** Waits for the store so the screen can initialise from settings on the client. */
export default function CapturePage() {
  const { people, now, loaded } = usePeople();
  const { settings } = useSettings();
  if (!loaded) return <main className="flex-1" aria-busy="true" />;
  return <CaptureScreen people={people} now={now} settings={settings} />;
}

function CaptureScreen({
  people,
  now,
  settings,
}: {
  people: Person[];
  now: Date;
  settings: Settings;
}) {
  const router = useRouter();
  const voiceSupported = services.voice.isSupported;

  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [parsed, setParsed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<CaptureValues>(() => ({
    name: "",
    metAt: new Date().toISOString(),
    place: { label: "" },
    placeAuto: true,
    howMet: "",
    interests: [],
    cadenceDays: settings.defaultCadenceDays,
    notes: "",
  }));
  /** Fields the user edited by hand; parsing never overwrites these. */
  const touched = useRef(new Set<keyof CaptureValues>());

  // Location: each request bumps `locReq`; the effect resolves it and records
  // which request finished, so `locating` is derived rather than set.
  const [locReq, setLocReq] = useState(1);
  const [locDone, setLocDone] = useState<{ id: number; note?: string }>({ id: 0 });
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const pos = await services.location.getCurrentPosition();
      const label = await services.location.reverseLabel(pos.lat, pos.lng);
      if (cancelled) return;
      setValues((v) =>
        touched.current.has("place")
          ? v
          : { ...v, place: { label, lat: pos.lat, lng: pos.lng }, placeAuto: true },
      );
      setLocDone({
        id: locReq,
        note:
          pos.source === "fallback"
            ? `Location unavailable — using ${label}. Tap the row to change.`
            : undefined,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [locReq]);
  const locating = locDone.id !== locReq;

  const change = (patch: Partial<CaptureValues>) => {
    for (const k of Object.keys(patch) as (keyof CaptureValues)[]) touched.current.add(k);
    setValues((v) => ({ ...v, ...patch }));
  };

  const parse = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      const draft = await services.ai.parseNote(text);
      const introducer = draft.introducerName
        ? people.find((p) => p.name.toLowerCase().startsWith(draft.introducerName!.toLowerCase()))
        : undefined;
      setValues((v) => {
        const t = touched.current;
        return {
          ...v,
          name: t.has("name") ? v.name : (draft.name ?? v.name),
          howMet: t.has("howMet") ? v.howMet : (draft.howMet ?? v.howMet),
          introducedById: t.has("introducedById")
            ? v.introducedById
            : (introducer?.id ?? v.introducedById),
          interests: t.has("interests")
            ? v.interests
            : Array.from(new Set([...v.interests, ...draft.interests])),
          notes: t.has("notes")
            ? v.notes
            : [draft.intent ? `Wants to ${draft.intent}.` : "", text].filter(Boolean).join("\n"),
        };
      });
      setParsed(true);
    },
    [people],
  );

  // Typed or dictated transcript: parse after a short pause.
  useEffect(() => {
    if (!transcript.trim()) return;
    const t = setTimeout(() => void parse(transcript), 600);
    return () => clearTimeout(t);
  }, [transcript, parse]);

  const save = async () => {
    if (!values.name.trim()) return;
    setSaving(true);
    const person = await services.people.create({
      name: values.name.trim(),
      metAt: values.metAt,
      place: values.place.label ? values.place : { label: "Somewhere" },
      howMet: values.howMet.trim() || "Just met",
      introducedById: values.introducedById,
      interests: values.interests,
      notes: values.notes.trim(),
      source: "me",
      closeness: "new",
      cadenceDays: values.cadenceDays,
      nextReachOutAt: addDays(new Date(), values.cadenceDays).toISOString(),
    });
    toast(`Saved ${person.name.split(" ")[0]}`);
    router.push(`/people/${person.id}`);
  };

  const first = values.name.trim().split(" ")[0];

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-6 pt-4">
      <header className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="Close"
          className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card"
        >
          <X aria-hidden className="size-6" />
        </Link>
        <h1 className="text-2xl">New person</h1>
        <Link href="/mixer" className="min-h-11 content-center px-1 text-base font-bold text-brand">
          Mixer
        </Link>
      </header>

      <section className="flex flex-col items-center gap-4 rounded-card border border-line bg-card p-5">
        <p className="text-base text-muted">Just met someone? Say it out loud.</p>
        {voiceSupported ? (
          <MicButton
            onInterim={setInterim}
            onFinal={(text) => {
              setInterim("");
              setTranscript((t) => (t ? `${t} ${text}` : text));
            }}
          />
        ) : (
          <p className="text-sm text-muted">
            Speech isn&apos;t supported in this browser, so type it instead.
          </p>
        )}
        <label className="sr-only" htmlFor="cap-transcript">
          Describe who you just met
        </label>
        <textarea
          id="cap-transcript"
          value={interim ? `${transcript} ${interim}`.trim() : transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={4}
          placeholder="Describe who you just met"
          className="w-full rounded-2xl bg-background px-4 py-3 text-base leading-snug text-ink placeholder:text-muted"
        />
        {!transcript && (
          <button
            type="button"
            onClick={() => setTranscript(EXAMPLE)}
            className="min-h-11 text-sm font-medium text-brand"
          >
            Try an example
          </button>
        )}
      </section>

      <CaptureForm
        values={values}
        onChange={change}
        people={people}
        now={now}
        onUseLocation={() => {
          touched.current.delete("place");
          setLocReq((n) => n + 1);
        }}
        locating={locating}
        locationNote={locDone.note}
        autoFilled={parsed}
      />

      <button
        type="button"
        onClick={save}
        disabled={!values.name.trim() || saving}
        className="mt-2 inline-flex min-h-14 items-center justify-center rounded-full bg-ink text-lg font-bold text-white disabled:opacity-40"
      >
        {first ? `Save ${first}` : "Save"}
      </button>
    </main>
  );
}
