"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Pencil, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/Skeleton";
import { Avatar } from "@/components/Avatar";
import { MicButton } from "@/components/MicButton";
import { formatElapsed } from "@/domain/mixer";
import type { MixerQueueItem } from "@/domain/types";
import { useMixer } from "@/hooks";
import { useClock } from "@/hooks/useClock";
import { services } from "@/services";

const SHOW = 3;

export default function MixerPage() {
  const router = useRouter();
  const m = useMixer();
  const clock = useClock();
  const [typed, setTyped] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const starting = useRef(false);

  // Start a session automatically the first time the screen opens.
  const needsSession = m.loaded && !m.session;
  const start = m.start;
  useEffect(() => {
    if (!needsSession || starting.current) return;
    starting.current = true;
    void (async () => {
      try {
        const pos = await services.location.getCurrentPosition();
        const label = await services.location.reverseLabel(pos.lat, pos.lng);
        await start("Mixer", { label, lat: pos.lat, lng: pos.lng });
      } finally {
        // Allow a retry on the next render if anything above threw.
        starting.current = false;
      }
    })();
  }, [needsSession, start]);

  const session = m.session;
  if (!session) return <Skeleton kind="page" />;

  const elapsed = clock ? formatElapsed(clock - new Date(session.startedAt).getTime()) : "0m";
  const captured = session.queue.length + session.savedCount;
  const queue = showAll ? session.queue : session.queue.slice(0, SHOW);
  const hidden = session.queue.length - queue.length;

  const addTyped = () => {
    if (!typed.trim()) return;
    void m.capture(typed.trim());
    setTyped("");
  };

  const endEvent = async () => {
    if (session.queue.length > 0) {
      router.push("/mixer/review");
      return;
    }
    await m.end();
    router.push("/");
  };

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <header className="flex items-center justify-between">
        <h1 className="text-[28px]">Mixer mode</h1>
        <span className="rounded-full bg-brand px-3 py-1.5 text-sm font-bold text-white">
          LIVE · {elapsed}
        </span>
      </header>

      <section className="flex items-center gap-3 rounded-card bg-card shadow-card ring-1 ring-line/60 p-4">
        <div className="min-w-0 flex-1">
          <EventTitle key={session.id} title={session.title} onCommit={(t) => void m.rename(t)} />
          <p className="text-sm text-muted">{session.place.label} · place and time added to everyone</p>
        </div>
        <div className="text-center">
          <div className="font-heading text-[34px] font-bold leading-none text-brand">{captured}</div>
          <div className="text-sm text-muted">captured</div>
        </div>
      </section>

      <section className="flex flex-col items-center gap-3 py-1">
        {services.voice.isSupported && (
          <MicButton size="lg" label='Hold and say: "Name, one thing"' onFinal={(t) => void m.capture(t)} />
        )}
        <p className="text-base text-muted">Example: &ldquo;Dana, drums in band&rdquo;</p>
        {/* Typed fallback is always available: no mic, noisy room, or desktop demo. */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTyped();
          }}
          className="flex w-full gap-2"
        >
          <label htmlFor="mixer-typed" className="sr-only">
            Name, one thing
          </label>
          <input
            id="mixer-typed"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={services.voice.isSupported ? "or type: Name, one thing" : 'Type: "Name, one thing"'}
            className="min-h-12 min-w-0 flex-1 rounded-full bg-card ring-1 ring-line/70 shadow-card px-4 text-base"
          />
          <button type="submit" disabled={!typed.trim()} className="min-h-12 rounded-full bg-ink px-5 text-base font-medium text-white disabled:opacity-40">
            Add
          </button>
        </form>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-brand-dark/80">Queue · finish tonight</h2>
        {session.queue.length === 0 ? (
          <p className="rounded-card bg-card/70 ring-1 ring-line/50 px-4 py-6 text-center text-sm text-muted">
            Nothing captured yet. Hold the mic and say a name and one thing.
          </p>
        ) : (
          <ul className="divide-y divide-line/70 rounded-card bg-card shadow-card ring-1 ring-line/60">
            {queue.map((item) =>
              editing === item.id ? (
                <QueueEditor key={item.id} item={item} onDone={(patch) => { void m.updateItem(item.id, patch); setEditing(null); }} onRemove={() => { void m.removeItem(item.id); setEditing(null); }} />
              ) : (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setEditing(item.id)}
                    className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-background/60"
                  >
                    {item.name ? (
                      <Avatar name={item.name} size="md" />
                    ) : (
                      <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background text-xl font-bold text-muted">?</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-heading text-base font-bold">{item.name ?? "Name unclear"}</span>
                      <span className="block truncate text-sm text-muted">&ldquo;{item.fact}&rdquo;</span>
                    </span>
                    {item.name ? (
                      <span className="text-sm font-bold text-brand">Ready</span>
                    ) : (
                      <span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-amber-text">Fix name</span>
                    )}
                  </button>
                </li>
              ),
            )}
            {hidden > 0 && (
              <li>
                <button type="button" onClick={() => setShowAll(true)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left">
                  <span className="flex size-11 items-center justify-center rounded-full bg-avatar-4 text-sm font-bold text-avatar-4-text">+{hidden}</span>
                  <span className="flex-1 text-base text-muted">{hidden} more waiting</span>
                  <span className="text-sm font-bold text-brand">View all</span>
                </button>
              </li>
            )}
          </ul>
        )}
      </section>

      <div className="mt-auto flex flex-col gap-3 pt-2">
        <p className="rounded-card bg-amber-tint px-4 py-3 text-base">
          Tonight at 9 PM: <strong>review and fill in the details</strong> while you still remember.
        </p>
        <div className="flex gap-2">
          <Link
            href="/mixer/review"
            aria-disabled={session.queue.length === 0}
            className={`inline-flex min-h-13 flex-[1.6] items-center justify-center rounded-full bg-ink text-base font-bold text-white ${session.queue.length === 0 ? "pointer-events-none opacity-40" : ""}`}
          >
            Finish now
          </Link>
          <button type="button" onClick={endEvent} className="inline-flex min-h-13 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-base font-bold">
            End event
          </button>
        </div>
      </div>
    </main>
  );
}

/**
 * Editable event name. Keeps its own draft while typing and commits on blur
 * or Enter — binding the input straight to the async store would reset the
 * caret and drop keystrokes.
 */
function EventTitle({ title, onCommit }: { title: string; onCommit: (title: string) => void }) {
  const [draft, setDraft] = useState(title);
  const commit = () => {
    const t = draft.trim() || "Mixer";
    setDraft(t);
    if (t !== title) onCommit(t);
  };
  return (
    <>
      <label htmlFor="mixer-title" className="sr-only">
        Event name
      </label>
      <input
        id="mixer-title"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className="w-full bg-transparent font-heading text-xl font-bold text-ink focus-visible:outline-none"
      />
    </>
  );
}

function QueueEditor({
  item,
  onDone,
  onRemove,
}: {
  item: MixerQueueItem;
  onDone: (patch: { name?: string; fact: string }) => void;
  onRemove: () => void;
}) {
  const [name, setName] = useState(item.name ?? "");
  const [fact, setFact] = useState(item.fact);
  const cls = "min-h-11 w-full rounded-xl border border-line bg-background px-3 text-base";
  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-dark/80">
        <Pencil aria-hidden className="size-3.5" /> Edit
      </div>
      <label className="sr-only" htmlFor={`q-name-${item.id}`}>Name</label>
      <input id={`q-name-${item.id}`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" autoFocus className={cls} />
      <label className="sr-only" htmlFor={`q-fact-${item.id}`}>One thing</label>
      <input id={`q-fact-${item.id}`} value={fact} onChange={(e) => setFact(e.target.value)} placeholder="One thing about them" className={cls} />
      <div className="flex gap-2">
        <button type="button" onClick={() => onDone({ name, fact })} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-full bg-ink text-sm font-medium text-white">
          <Check aria-hidden className="size-4" /> Done
        </button>
        <button type="button" onClick={onRemove} aria-label="Remove from queue" className="flex size-11 items-center justify-center rounded-full border border-line text-muted">
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </li>
  );
}
