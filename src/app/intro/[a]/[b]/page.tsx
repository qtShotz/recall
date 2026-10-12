"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, ChevronLeft, FlaskConical } from "lucide-react";
import { Suspense, useState } from "react";
import { Skeleton } from "@/components/Skeleton";
import { Avatar } from "@/components/Avatar";
import { inputClass } from "@/components/BottomSheet";
import { toast } from "@/components/Toast";
import { introMessage, sharedBetween } from "@/domain/graph";
import { firstName } from "@/domain/peopleFilters";
import type { Intro, IntroStatus, Person } from "@/domain/types";
import { useIntros } from "@/hooks";
import { ME, services } from "@/services";
import { MockBadge } from "@/components/MockBadge";

export default function IntroPage() {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <IntroScreen />
    </Suspense>
  );
}

const placePhrase = (p: Person) => p.place.label.replace(/\s*\(.*\)$/, "").toLowerCase();

function IntroScreen() {
  const { a: aId, b: bId } = useParams<{ a: string; b: string }>();
  const intros = useIntros();
  const a = intros.person(aId);
  const b = intros.person(bId);
  const existing = intros.between(aId, bId);
  const interest = a && b ? (sharedBetween(a, b)[0] ?? "the same things") : "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (!intros.loaded) return <Skeleton kind="page" />;
  if (!a || !b) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl">Can&apos;t find those two</h1>
        <Link href="/network" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white">
          Back to Network
        </Link>
      </main>
    );
  }

  const message = existing?.message ?? draft ?? introMessage(ME, interest);
  const connected = existing ? intros.isConnected(existing) : false;
  const declined = existing ? intros.isDeclined(existing) : false;

  const send = async () => {
    setSending(true);
    await intros.propose({
      personAId: a.id,
      personBId: b.id,
      reason: `Both love ${interest}.`,
      message,
    });
    toast(`Asked ${firstName(a.name)} and ${firstName(b.name)}`);
    setSending(false);
  };

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <header className="flex items-center gap-2">
        <Link href="/network" aria-label="Back to Network" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[28px]">Introduce friends</h1>
      </header>

      <section className="flex flex-col items-center rounded-card bg-card shadow-card ring-1 ring-line/60 p-4 text-center">
        <div className="flex items-center gap-3">
          <Avatar name={a.name} size="lg" />
          <span aria-hidden className={`h-1 w-14 rounded-full ${connected ? "bg-brand" : "border-t-4 border-dashed border-amber"}`} />
          <Avatar name={b.name} size="lg" />
        </div>
        <h2 className="mt-3 text-2xl leading-tight">
          {firstName(a.name)} and {firstName(b.name)}
        </h2>
        <p className="mt-1 text-base text-muted">
          You know them from different places: {firstName(a.name)} from {placePhrase(a)}, {firstName(b.name)} from{" "}
          {placePhrase(b)}. Both love {interest}.
        </p>
      </section>

      {connected ? (
        <section className="rounded-card bg-brand p-4 text-white">
          <p className="flex items-center gap-2 font-heading text-xl font-bold">
            <Check aria-hidden className="size-6" />
            They&apos;re connected
          </p>
          <p className="mt-1 text-base text-[#E3F6F1]">
            Both said yes, so each got the other&apos;s name. You&apos;ll see the link on your network.
          </p>
          <Link href="/network" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-brand-dark">
            See it on the graph
          </Link>
        </section>
      ) : declined ? (
        <section className="rounded-card bg-background p-4">
          <p className="font-heading text-xl font-bold">They passed, nothing was shared.</p>
          <p className="mt-1 text-base text-muted">
            Neither person learned the other was asked. You can try again another time.
          </p>
        </section>
      ) : (
        <section className="rounded-card bg-card shadow-card ring-1 ring-line/60 p-4">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-dark/80">How it works</h2>
          <ol className="flex flex-col gap-2">
            {["You suggest the intro", "Each of them is asked separately", "Only if both say yes, they're connected"].map((step, i) => {
              const done = existing ? i < 2 : i < 1;
              return (
                <li key={step} className="flex items-center gap-3 text-base">
                  <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-brand text-white" : "bg-[#C9CED8] text-ink"}`}>
                    {i + 1}
                  </span>
                  {step}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section className="rounded-card bg-card shadow-card ring-1 ring-line/60 p-4">
        <h2 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-brand-dark/80">What they&apos;ll read</h2>
        {editing && !existing ? (
          <textarea
            value={message}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            aria-label="Message they'll receive"
            autoFocus
            onBlur={() => setEditing(false)}
            className={inputClass}
          />
        ) : (
          <p className="text-base leading-snug">&ldquo;{message}&rdquo;</p>
        )}
        {existing && (
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusPill name={firstName(a.name)} status={existing.statusA} />
            <StatusPill name={firstName(b.name)} status={existing.statusB} />
          </div>
        )}
      </section>

      <section className="flex items-center gap-4 rounded-card bg-ink px-4 py-3 text-white">
        <span className="font-heading text-[40px] font-bold leading-none text-[#5ED1BE]">{intros.stats.people}</span>
        <span>
          <span className="block text-base leading-snug">people you&apos;ve connected this semester</span>
          <span className="block text-sm text-[#A9B2C3]">
            {intros.stats.accepted} {intros.stats.accepted === 1 ? "intro" : "intros"} accepted · {intros.stats.waiting} waiting
          </span>
        </span>
      </section>

      {existing && !connected && !declined && services.mode === "local" && (
        <SimulateReplies intro={existing} a={a} b={b} onReply={intros.respond} />
      )}

      {!existing && (
        <div className="mt-auto flex gap-2 pt-2">
          <button
            type="button"
            onClick={send}
            disabled={sending || !message.trim()}
            className="inline-flex min-h-13 flex-[1.6] items-center justify-center rounded-full bg-ink text-base font-bold text-white disabled:opacity-40"
          >
            Send to both
          </button>
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            className="inline-flex min-h-13 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-base font-bold"
          >
            {editing ? "Done" : "Edit text"}
          </button>
        </div>
      )}
    </main>
  );
}

function StatusPill({ name, status }: { name: string; status: IntroStatus }) {
  const style =
    status === "yes"
      ? "bg-brand-tint text-brand-dark"
      : status === "no"
        ? "bg-background text-muted"
        : "bg-amber-tint text-amber-text";
  const word = status === "yes" ? "said yes" : status === "no" ? "passed" : "waiting";
  return (
    <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${style}`}>
      {name}: {word}
    </span>
  );
}

/**
 * MOCK: there is no messaging backend, so in demo mode the replies are
 * simulated here. Hidden outside NEXT_PUBLIC_DATA_MODE=local.
 */
function SimulateReplies({
  intro,
  a,
  b,
  onReply,
}: {
  intro: Intro;
  a: Person;
  b: Person;
  onReply: (id: string, side: "A" | "B", status: IntroStatus) => Promise<unknown>;
}) {
  const btn = "inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-sm font-medium disabled:opacity-40";
  const row = (side: "A" | "B", person: Person, status: IntroStatus) => (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-sm font-medium">{firstName(person.name)}</span>
      <button type="button" disabled={status !== "pending"} onClick={() => void onReply(intro.id, side, "yes")} className={btn}>
        Says yes
      </button>
      <button type="button" disabled={status !== "pending"} onClick={() => void onReply(intro.id, side, "no")} className={btn}>
        Says no
      </button>
    </div>
  );
  return (
    <section className="rounded-card bg-amber-tint/50 ring-1 ring-amber/40 p-4">
      <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-text">
        <FlaskConical aria-hidden className="size-4" />
        Simulate replies · demo only <MockBadge what="no messages go out; replies are simulated" />
      </h2>
      <div className="flex flex-col gap-2">
        {row("A", a, intro.statusA)}
        {row("B", b, intro.statusB)}
      </div>
    </section>
  );
}
