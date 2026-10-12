"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Suspense, useState } from "react";
import { Skeleton } from "@/components/Skeleton";
import { Avatar } from "@/components/Avatar";
import { Switch } from "@/components/Switch";
import { MessageOption } from "@/components/nudge/MessageOption";
import { toast } from "@/components/Toast";
import { addDays, formatShortDate, relativePast } from "@/domain/dates";
import {
  existingFollowUp,
  followUpDate,
  followUpTitle,
  heroBlurb,
  nextUp,
} from "@/domain/nudges";
import { firstName } from "@/domain/peopleFilters";
import type { NudgeSuggestion } from "@/domain/types";
import { useGiveFirst, useNotifications, useNudges, usePerson, useReminders } from "@/hooks";
import { services } from "@/services";
import { MockBadge } from "@/components/MockBadge";

export default function NudgePage() {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <NudgeScreen />
    </Suspense>
  );
}

function NudgeScreen() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const p = usePerson(id);
  const { nudges } = useNudges(id);
  const give = useGiveFirst(id);
  const { items } = useNotifications();
  const { reminders } = useReminders();

  // Which option set is on screen, and the user's edits to each text.
  const options: NudgeSuggestion[] = give.event ? give.options : nudges;
  const [chosen, setSelected] = useState(0);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const textOf = (n: NudgeSuggestion) => edits[n.id] ?? n.text;
  // Options arrive async; clamp the selection instead of syncing it in an effect.
  const selected = chosen < options.length ? chosen : 0;

  if (!p.loaded) return <Skeleton kind="page" />;
  if (!p.person) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl">Person not found</h1>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white">
          Back to People
        </Link>
      </main>
    );
  }

  const person = p.person;
  const first = firstName(person.name);
  const phone = person.links?.find((l) => l.kind === "phone")?.value;
  const current = options[selected];
  const next = nextUp(items, person.id);
  const followUp = give.event ? existingFollowUp(reminders, person, give.event) : undefined;

  const send = async () => {
    if (!current) return;
    const body = textOf(current);
    if (phone) {
      services.messaging.openSms(phone, body);
      toast(`Opening Messages for ${first}`);
    } else {
      const ok = await services.messaging.copy(body);
      toast(ok ? "Copied — paste it anywhere" : "Couldn't copy on this device");
    }
  };

  const snooze = async () => {
    const until = addDays(new Date(), 3).toISOString();
    await services.notifications.schedule(person.id, until);
    toast(`Snoozed until ${formatShortDate(until)}`);
    router.push(`/people/${person.id}`);
  };

  const done = async () => {
    await services.notifications.markDone(person.id);
    toast(`Nice. Next reminder in ${person.cadenceDays} days`);
    router.push(`/people/${person.id}`);
  };

  const toggleFollowUp = async (on: boolean) => {
    if (!give.event) return;
    if (on) {
      await services.notifications.remind(
        followUpTitle(person, give.event),
        followUpDate(give.event),
        `/people/${person.id}/nudge`,
      );
      toast("Follow-up reminder set");
    } else if (followUp) {
      await services.notifications.dismissReminder(followUp.id);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <Link
        href={`/people/${person.id}`}
        aria-label={`Back to ${person.name}`}
        className="-ml-2 flex size-11 items-center justify-center rounded-full text-ink hover:bg-card"
      >
        <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
      </Link>

      {give.event ? (
        <section className="rounded-card bg-brand p-4 text-white">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#BDEBE1]">A nudge that gives</p>
          <div className="flex items-start gap-4">
            <Avatar name={person.name} size="lg" />
            <h1 className="text-2xl leading-tight text-white">
              {first} has {/interview/i.test(give.event.text) ? "an interview" : "something on"}{" "}
              {new Date(give.event.date).toLocaleDateString("en-US", { weekday: "long" })}
            </h1>
          </div>
          <p className="mt-3 text-base leading-snug text-[#E3F6F1]">
            You noted this on {formatShortDate(person.createdAt)}. A short message today means more
            than a catch-up message later.
          </p>
        </section>
      ) : (
        <section className="rounded-card bg-amber p-4">
          <div className="flex items-start gap-4">
            <Avatar name={person.name} size="lg" />
            <div className="min-w-0">
              <h1 className="text-2xl leading-tight">Time to reach out to {first}</h1>
              <p className="mt-1 text-base text-amber-text">
                You met {relativePast(person.metAt, p.now)} at the {person.place.label}
              </p>
            </div>
          </div>
          <p className="mt-3 text-base leading-snug">{heroBlurb(person)}</p>
        </section>
      )}

      <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-dark/80">
        <Sparkles aria-hidden className="size-4 text-brand" />
        {give.event ? "Ways to help" : "Suggested messages"} <MockBadge what="templated suggestions stand in for AI" />
      </h2>

      {options.length === 0 ? (
        <p className="text-sm text-muted">Thinking of something to say…</p>
      ) : (
        <div className="flex flex-col gap-2">
          {options.map((n, i) => (
            <MessageOption
              key={n.id}
              label={n.label}
              text={textOf(n)}
              selected={i === selected}
              onSelect={() => setSelected(i)}
              onChange={(t) => setEdits((e) => ({ ...e, [n.id]: t }))}
            />
          ))}
        </div>
      )}

      {give.event && (
        <div className="flex items-center justify-between gap-3 rounded-card bg-amber-tint px-4 py-3">
          <span className="text-base">
            Remind me {new Date(followUpDate(give.event)).toLocaleDateString("en-US", { weekday: "long" })} to
            ask how it went
          </span>
          <Switch checked={!!followUp} onChange={toggleFollowUp} label="Remind me to ask how it went" />
        </div>
      )}

      <div className="mt-auto flex gap-2 pt-1">
        <button
          type="button"
          onClick={send}
          disabled={!current}
          className="inline-flex min-h-13 flex-[1.6] items-center justify-center rounded-full bg-ink text-base font-bold text-white disabled:opacity-40"
        >
          Send in Messages
        </button>
        <button
          type="button"
          onClick={snooze}
          className="inline-flex min-h-13 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-base font-bold"
        >
          {give.event ? "Snooze" : "Snooze 3d"}
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={done} className="min-h-11 shrink-0 text-base font-bold text-brand">
          Done · every {person.cadenceDays} days
        </button>
        {give.event ? (
          <p className="min-w-0 truncate text-right text-sm text-muted">Add events to anyone&apos;s profile</p>
        ) : (
          next && (
            <Link
              href={next.href}
              className="inline-flex min-h-11 min-w-0 items-center justify-end gap-1 text-right text-sm font-bold text-muted hover:text-ink"
            >
              <span className="truncate">Next: {next.title.replace(/^Reach out to |^Ask /, "")}</span>
              <ChevronRight aria-hidden className="size-4 shrink-0" />
            </Link>
          )
        )}
      </div>
    </main>
  );
}
