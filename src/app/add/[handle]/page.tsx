"use client";

import { useParams } from "next/navigation";
import { Check } from "lucide-react";
import { Suspense, useState } from "react";
import { SelfAddForm, emptyValues, toPayload, type SelfAddValues } from "@/components/addme/SelfAddForm";
import { toast } from "@/components/Toast";
import { firstName } from "@/domain/peopleFilters";
import type { Person } from "@/domain/types";
import { ME, services } from "@/services";

/**
 * The OTHER person's page: public, no app chrome. They share what they
 * want; the host adds private notes later on their own side.
 */
export default function AddMePublicPage() {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <PublicScreen />
    </Suspense>
  );
}

type Stage = { kind: "form" } | { kind: "done"; person: Person } | { kind: "removed" };

function PublicScreen() {
  const { handle } = useParams<{ handle: string }>();
  const host = ME;
  const [values, setValues] = useState<SelfAddValues>(emptyValues);
  const [stage, setStage] = useState<Stage>({ kind: "form" });
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  if (handle !== host.handle) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
        <h1 className="text-2xl">This link isn&apos;t active</h1>
        <p className="text-base text-muted">Ask for a fresh one.</p>
      </main>
    );
  }

  const submit = async () => {
    if (!values.name.trim()) return;
    setBusy(true);
    try {
      // MOCK: saved into the host's local notebook with the place and time of submission.
      const person = editingId
        ? await services.share.updateSelfAdded(editingId, toPayload(values))
        : await services.share.submitSelfAdded(toPayload(values));
      setEditingId(person.id);
      setStage({ kind: "done", person });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!editingId) return;
    await services.share.removeSelfAdded(editingId);
    setEditingId(null);
    setValues(emptyValues());
    setStage({ kind: "removed" });
  };

  if (stage.kind === "removed") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl">You&apos;re removed</h1>
        <p className="text-base text-muted">
          {firstName(host.name)} no longer has anything you shared. Nothing else was kept.
        </p>
        <button
          type="button"
          onClick={() => setStage({ kind: "form" })}
          className="mt-2 inline-flex min-h-11 items-center rounded-full border border-line bg-card px-5 text-sm font-medium"
        >
          Start over
        </button>
      </main>
    );
  }

  if (stage.kind === "done") {
    const p = stage.person;
    return (
      <main className="flex flex-1 flex-col gap-4 px-5 pb-8 pt-8">
        <section className="rounded-card bg-brand p-5 text-white">
          <p className="flex items-center gap-2 font-heading text-2xl font-bold">
            <Check aria-hidden className="size-7" />
            Shared with {firstName(host.name)}
          </p>
          <p className="mt-2 text-base text-[#E3F6F1]">
            {firstName(host.name)} now has your name
            {p.interests.length ? `, ${p.interests.length} interest${p.interests.length === 1 ? "" : "s"}` : ""}
            {p.bio ? ", a short bio" : ""}
            {p.links?.length ? ` and ${p.links.length} ${p.links.length === 1 ? "link" : "links"}` : ""}. Nothing
            else.
          </p>
        </section>
        <section className="rounded-card border border-line bg-card p-4">
          <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">What you shared</h2>
          <p className="font-heading text-lg font-bold">{p.name}</p>
          {p.bio && <p className="mt-1 text-base">{p.bio}</p>}
          {p.interests.length > 0 && (
            <p className="mt-1 text-base text-muted">{p.interests.map(cap).join(" · ")}</p>
          )}
        </section>
        <div className="mt-auto flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={() => setStage({ kind: "form" })}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-ink text-base font-medium text-white"
          >
            Edit my info
          </button>
          <button
            type="button"
            onClick={remove}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-card text-base font-medium text-[#B42318]"
          >
            Remove me
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-5 px-5 pb-8 pt-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-brand">
          {editingId ? "Edit what you shared" : "What the other person sees"}
        </p>
        <h1 className="mt-1 text-[32px] leading-tight">{firstName(host.name)} wants to remember you</h1>
        <p className="mt-2 text-base text-muted">Only your name is required. Everything else is up to you.</p>
      </header>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="flex flex-col gap-5"
      >
        <SelfAddForm hostFirstName={firstName(host.name)} values={values} onChange={setValues} />
        <button
          type="submit"
          disabled={!values.name.trim() || busy}
          onClick={() => {
            if (!values.name.trim()) toast("Your name is the one thing we need");
          }}
          className="inline-flex min-h-14 items-center justify-center rounded-full bg-ink text-lg font-bold text-white disabled:opacity-40"
        >
          {editingId ? "Save changes" : `Share with ${firstName(host.name)}`}
        </button>
      </form>
    </main>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
