"use client";

import Link from "next/link";
import { Check, ChevronLeft, Copy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { toast } from "@/components/Toast";
import { DEFAULT_PROMPT, GROUP_SIZES, buildGuestList, circlesMixed, inviteMessage, type Guest } from "@/domain/gather";
import { usePeople } from "@/hooks";
import { ME, services } from "@/services";
import { MockBadge } from "@/components/MockBadge";

export default function GatherPage() {
  const { people, now, loaded } = usePeople();
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [guests, setGuests] = useState<{ forPrompt: string; list: Guest[] } | null>(null);
  const [selected, setSelected] = useState<Set<string> | null>(null);
  const [size, setSize] = useState(5);
  /** Captured at send time so later refreshes can't change the confirmation. */
  const [sent, setSent] = useState<{ message: string; count: number; prompt: string } | null>(null);

  // Re-rank after a short pause when the prompt changes (or when people are
  // added/removed). Deliberately NOT on every store refresh or clock tick —
  // that would throw away a hand-picked selection mid-flow.
  const peopleCount = people.length;
  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    const t = setTimeout(() => {
      void services.ai.suggestGuests(prompt, people).then((s) => {
        if (cancelled) return;
        const list = buildGuestList(s, people, now);
        setGuests({ forPrompt: prompt, list });
        // A new prompt preselects the suggested people up to the group size.
        setSelected(new Set(list.filter((g) => g.suggested).slice(0, size - 1).map((g) => g.person.id)));
      });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // people/now/size read at run time; only prompt, load and head-count re-run it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt, loaded, peopleCount]);

  const list = useMemo(() => guests?.list ?? [], [guests]);
  const chosen = useMemo(
    () => list.filter((g) => selected?.has(g.person.id)).map((g) => g.person),
    [list, selected],
  );
  const circles = circlesMixed(chosen);
  const maxGuests = size - 1;

  const toggle = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else if (next.size >= maxGuests) {
        toast(`Group of ${size} is full — bump the size or untick someone`);
        return s;
      } else next.add(id);
      return next;
    });
  };

  const send = async () => {
    await services.gatherings.create({ title: prompt.trim(), invitedPersonIds: chosen.map((p) => p.id) });
    // MOCK: nothing is actually sent; the user gets a message to share.
    setSent({ message: inviteMessage(prompt, ME.name, chosen), count: chosen.length, prompt: prompt.trim() });
  };

  if (sent) {
    return (
      <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
        <header className="flex items-center gap-2">
          <Link href="/" aria-label="Back to People" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
            <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
          </Link>
          <h1 className="text-[28px]">Gather</h1>
        </header>
        <section className="rounded-card bg-brand p-5 text-white">
          <p className="flex items-center gap-2 font-heading text-xl font-bold">
            <Check aria-hidden className="size-6" />
            Invites ready <MockBadge what="nothing is sent; you get a message to paste" className="text-ink" />
          </p>
          <p className="mt-1 text-base text-[#E3F6F1]">
            {sent.count} {sent.count === 1 ? "person" : "people"} for &ldquo;{sent.prompt}&rdquo;. Paste this into your group chat.
          </p>
        </section>
        <section className="rounded-card bg-card shadow-card ring-1 ring-line/60 p-4">
          <p className="text-lg leading-snug">&ldquo;{sent.message}&rdquo;</p>
          <button
            type="button"
            onClick={async () => {
              const ok = await services.messaging.copy(sent.message);
              toast(ok ? "Copied — paste it anywhere" : "Couldn't copy on this device");
            }}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-base font-medium text-white"
          >
            <Copy aria-hidden className="size-4" />
            Copy message
          </button>
        </section>
        <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-base font-medium">
          Done
        </Link>
        <p className="mt-auto text-center text-sm text-muted">
          Each person sees who&apos;s invited, never your notes about them.
        </p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <header className="flex items-center gap-2">
        <Link href="/" aria-label="Back to People" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[28px]">Gather</h1>
      </header>

      <label className="block">
        <span className="mb-1.5 block font-heading text-base font-bold">What do you want to do?</span>
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Boba after class, Thursday"
          className="h-12 w-full rounded-card bg-card shadow-card ring-1 ring-line/60 px-4 text-base text-ink placeholder:text-muted"
        />
      </label>

      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-brand-dark/80">People who&apos;d click</h2>
        {chosen.length > 0 && (
          <span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-brand-dark">
            Mixes {circles} {circles === 1 ? "circle" : "circles"}
          </span>
        )}
      </div>

      {!guests || guests.forPrompt !== prompt ? (
        <p className="text-sm text-muted" aria-live="polite">Thinking about who&apos;d click…</p>
      ) : (
        <ul className="divide-y divide-line/70 rounded-card bg-card shadow-card ring-1 ring-line/60">
          {list.map((g) => {
            const on = selected?.has(g.person.id) ?? false;
            return (
              <li key={g.person.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(g.person.id)}
                  className="flex min-h-13 w-full items-center gap-3.5 px-4 py-2 text-left hover:bg-background/60"
                >
                  <Avatar name={g.person.name} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-heading text-base font-bold">{g.person.name}</span>
                    <span className="block truncate text-sm text-muted">{g.reason}</span>
                  </span>
                  <span
                    aria-hidden
                    className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 ${
                      on ? "border-brand bg-brand text-white" : "border-line bg-card"
                    }`}
                  >
                    {on && <Check className="size-5" strokeWidth={3} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <section className="flex items-center justify-between rounded-card bg-card shadow-card ring-1 ring-line/60 px-4 py-2">
        <span className="text-base">Group size</span>
        <div role="radiogroup" aria-label="Group size" className="flex gap-2">
          {GROUP_SIZES.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={size === n}
              onClick={() => setSize(n)}
              className={`flex size-11 items-center justify-center rounded-full border text-base font-medium ${
                size === n ? "border-ink bg-ink text-white" : "border-line bg-card"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-auto flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={send}
          disabled={chosen.length === 0 || !prompt.trim()}
          className="inline-flex min-h-13 items-center justify-center rounded-full bg-ink text-base font-bold text-white disabled:opacity-40"
        >
          Send {chosen.length} {chosen.length === 1 ? "invite" : "invites"}
        </button>
        <p className="text-center text-sm text-muted">
          Each person sees who&apos;s invited, never your notes about them.
        </p>
      </div>
    </main>
  );
}
